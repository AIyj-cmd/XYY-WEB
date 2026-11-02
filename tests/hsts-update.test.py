#!/usr/bin/env python3
"""Offline fixture coverage for deploy/production/web/update-hsts.py only."""

from __future__ import annotations

import hashlib
import importlib.util
import os
from pathlib import Path
import stat
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("update_hsts", ROOT / "deploy/production/web/update-hsts.py")
assert SPEC and SPEC.loader
UPDATE_HSTS = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(UPDATE_HSTS)


def fixture_config() -> str:
    return """http {
    server {
        listen 443 ssl http2;
        server_name www.56xyy.com;
        add_header Strict-Transport-Security \"max-age=604800\" always;
    }
    server {
        listen 443 ssl http2;
        server_name 56xyy.com;
        add_header Strict-Transport-Security \"max-age=604800\" always;
    }
}
"""


class HstsUpdateTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.config = self.root / "nginx.conf"
        self.config.write_text(fixture_config(), encoding="utf-8")
        self.config.chmod(0o640)
        self.backups = self.root / "backups"
        self.log = self.root / "commands.log"
        self.owner = (os.geteuid(), os.getegid())

    def tearDown(self) -> None:
        self.temp.cleanup()

    def command(self, name: str, exits: list[int]) -> Path:
        state = self.root / f"{name}.count"
        path = self.root / name
        path.write_text(
            "#!/bin/sh\n"
            f"count_file='{state}'\n"
            "count=0; [ -f \"$count_file\" ] && count=$(cat \"$count_file\")\n"
            "count=$((count + 1)); printf '%s' \"$count\" > \"$count_file\"\n"
            f"printf '%s-%s stdout\\n' '{name}' \"$count\"\n"
            f"printf '%s-%s stderr\\n' '{name}' \"$count\" >&2\n"
            f"printf '%s-%s\\n' '{name}' \"$count\" >> '{self.log}'\n"
            f"set -- {' '.join(str(code) for code in exits)}\n"
            "index=$count; while [ \"$index\" -gt 1 ]; do shift; index=$((index - 1)); done\n"
            "exit \"$1\"\n",
            encoding="utf-8",
        )
        path.chmod(path.stat().st_mode | stat.S_IXUSR)
        return path

    def run_update(self, nginx_exits: list[int] | None = None,
                   reload_exits: list[int] | None = None) -> dict[str, object]:
        original = self.config.read_bytes()
        return UPDATE_HSTS.perform_update(
            config=self.config, backup_dir=self.backups, actual_host="l4",
            expected_sha256=hashlib.sha256(original).hexdigest(),
            nginx_binary=str(self.command("nginx", nginx_exits or [0])),
            systemctl_binary=str(self.command("systemctl", reload_exits or [0])),
            backup_owner=self.owner,
        )

    def assert_unchanged_before_commands(self, expected: str = fixture_config()) -> None:
        self.assertEqual(self.config.read_text(encoding="utf-8"), expected)
        self.assertFalse(self.log.exists())

    def test_success_updates_exactly_two_headers_preserves_metadata_and_writes_receipt(self) -> None:
        prior = self.config.stat()
        receipt = self.run_update()
        updated = self.config.read_text(encoding="utf-8")
        self.assertEqual(updated.count(UPDATE_HSTS.NEW_HEADER), 2)
        self.assertNotIn(UPDATE_HSTS.OLD_HEADER, updated)
        current = self.config.stat()
        self.assertEqual((current.st_uid, current.st_gid, stat.S_IMODE(current.st_mode)),
                         (prior.st_uid, prior.st_gid, stat.S_IMODE(prior.st_mode)))
        self.assertEqual(self.log.read_text(encoding="utf-8").splitlines(), ["nginx-1", "systemctl-1"])
        self.assertEqual(receipt["result"], "APPLIED")
        self.assertIn("nginx-1 stderr", str(receipt["candidateNginxTest"]["stderr"]))
        self.assertTrue(Path(str(receipt["receipt"])).is_file())
        self.assertEqual(Path(str(receipt["backup"])).read_text(encoding="utf-8"), fixture_config())

    def test_digest_drift_and_host_mismatch_refuse_before_write(self) -> None:
        cases = (("l4", "0" * 64, "CONFIG_SHA256_MISMATCH"),
                 ("not-l4", hashlib.sha256(self.config.read_bytes()).hexdigest(), "HOST_MISMATCH"))
        for host, digest, reason in cases:
            with self.subTest(reason=reason), self.assertRaisesRegex(UPDATE_HSTS.HstsError, reason):
                UPDATE_HSTS.perform_update(
                    config=self.config, backup_dir=self.backups, actual_host=host, expected_sha256=digest,
                    nginx_binary=str(self.command("nginx", [0])), systemctl_binary=str(self.command("systemctl", [0])),
                    backup_owner=self.owner,
                )
            self.assert_unchanged_before_commands()
            self.assertFalse(self.backups.exists())

    def test_nonregular_config_overwide_backup_and_invalid_hsts_refuse_before_write(self) -> None:
        target = self.root / "real.conf"
        target.write_text(fixture_config(), encoding="utf-8")
        self.config.unlink()
        self.config.symlink_to(target)
        with self.assertRaisesRegex(UPDATE_HSTS.HstsError, "CONFIG_NOT_REGULAR"):
            self.run_update()
        self.assertFalse(self.backups.exists())
        self.assertFalse(self.log.exists())

        self.config.unlink()
        self.config.write_text(fixture_config(), encoding="utf-8")
        self.backups.mkdir(mode=0o700)
        self.backups.chmod(0o750)
        with self.assertRaisesRegex(UPDATE_HSTS.HstsError, "BACKUP_DIR_PERMISSION_MISMATCH"):
            self.run_update()
        self.assert_unchanged_before_commands()

        self.backups.chmod(0o700)
        invalid = fixture_config().replace("604800", "123")
        self.config.write_text(invalid, encoding="utf-8")
        with self.assertRaisesRegex(UPDATE_HSTS.HstsError, "HSTS_TARGET_VALUE_COUNT_MISMATCH"):
            self.run_update()
        self.assert_unchanged_before_commands(invalid)

    def test_nginx_test_failure_restores_and_persists_diagnostic_receipt(self) -> None:
        with self.assertRaisesRegex(UPDATE_HSTS.HstsError, "NGINX_TEST_FAILED_RESTORED") as raised:
            self.run_update(nginx_exits=[1, 0])
        evidence = raised.exception.evidence
        self.assertEqual(self.config.read_text(encoding="utf-8"), fixture_config())
        self.assertEqual(self.log.read_text(encoding="utf-8").splitlines(), ["nginx-1", "nginx-2"])
        self.assertEqual(evidence["candidateNginxTest"]["exitCode"], 1)
        self.assertIn("nginx-1 stderr", str(evidence["candidateNginxTest"]["stderr"]))
        self.assertEqual(evidence["restoredConfigNginxTest"]["exitCode"], 0)
        self.assertTrue(Path(str(evidence["receipt"])).is_file())

    def test_reload_failure_restores_retests_and_once_reloads_original(self) -> None:
        with self.assertRaisesRegex(UPDATE_HSTS.HstsError, "NGINX_RELOAD_FAILED_RESTORED") as raised:
            self.run_update(nginx_exits=[0, 0], reload_exits=[1, 0])
        evidence = raised.exception.evidence
        self.assertEqual(self.config.read_text(encoding="utf-8"), fixture_config())
        self.assertEqual(self.log.read_text(encoding="utf-8").splitlines(),
                         ["nginx-1", "systemctl-1", "nginx-2", "systemctl-2"])
        self.assertEqual(evidence["initialReload"]["exitCode"], 1)
        self.assertIn("systemctl-1 stderr", str(evidence["initialReload"]["stderr"]))
        self.assertEqual(evidence["restoredConfigNginxTest"]["exitCode"], 0)
        self.assertEqual(evidence["rollbackReload"]["exitCode"], 0)
        self.assertEqual(evidence["runtimeState"], "not_independently_verified_after_failed_initial_reload")
        self.assertTrue(Path(str(evidence["receipt"])).is_file())


if __name__ == "__main__":
    unittest.main(verbosity=2)
