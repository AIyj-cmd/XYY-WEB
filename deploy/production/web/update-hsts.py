#!/usr/bin/env python3
"""Fail-closed, host-local HSTS updater for XYY-20261102-07.

This tool has no SSH, upload, CMS, network, or retry behaviour. It is not an
authorization mechanism: Sol must first obtain the separately required exact
production authorization before running it with --execute on the target host.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import socket
import stat
import subprocess
import sys
import tempfile


TASK = "XYY-20261102-07"
EXPECTED_HOST = "l4"
CONFIG_PATH = Path("/etc/nginx/nginx.conf")
BACKUP_DIR = Path("/var/backups/xyy-nginx-hsts")
NGINX_BIN = "/usr/sbin/nginx"
SYSTEMCTL_BIN = "/usr/bin/systemctl"
EXPECTED_SHA256 = "4ba40e0453cce9138d09801b105bb72214b5cd2e47908c6870006fd5f0b3582b"
OLD_HEADER = 'add_header Strict-Transport-Security "max-age=604800" always;'
NEW_HEADER = 'add_header Strict-Transport-Security "max-age=15552000" always;'
TARGET_HOSTS = ("www.56xyy.com", "56xyy.com")


class HstsError(RuntimeError):
    """A fail-closed validation or execution error with non-secret evidence."""

    def __init__(self, code: str, evidence: dict[str, object] | None = None):
        super().__init__(code)
        self.code = code
        self.evidence = evidence or {}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def command_result(command: list[str]) -> dict[str, object]:
    """Capture diagnostics for receipts without emitting them during execution."""
    try:
        completed = subprocess.run(
            command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            check=False, text=True,
        )
        return {"exitCode": completed.returncode, "stdout": completed.stdout, "stderr": completed.stderr}
    except OSError as error:
        return {"exitCode": 127, "stdout": "", "stderr": str(error)}


def regular_lstat(path: Path, code: str) -> os.stat_result:
    try:
        metadata = path.lstat()
    except FileNotFoundError as error:
        raise HstsError(code) from error
    if stat.S_ISLNK(metadata.st_mode) or not stat.S_ISREG(metadata.st_mode):
        raise HstsError(code)
    return metadata


def read_regular_file(path: Path) -> tuple[bytes, os.stat_result]:
    before = regular_lstat(path, "CONFIG_NOT_REGULAR")
    try:
        descriptor = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0))
    except OSError as error:
        raise HstsError("CONFIG_NOT_REGULAR") from error
    try:
        opened = os.fstat(descriptor)
        if not stat.S_ISREG(opened.st_mode) or (opened.st_dev, opened.st_ino) != (before.st_dev, before.st_ino):
            raise HstsError("CONFIG_CHANGED_DURING_READ")
        with os.fdopen(descriptor, "rb", closefd=False) as handle:
            return handle.read(), before
    finally:
        os.close(descriptor)


def atomic_write(path: Path, data: bytes, owner: tuple[int, int], mode: int) -> None:
    """Write, fsync, preserve owner/mode, then atomically replace one file."""
    descriptor, temporary_name = tempfile.mkstemp(prefix=f".{path.name}.hsts-", dir=path.parent)
    temporary = Path(temporary_name)
    try:
        os.fchown(descriptor, owner[0], owner[1])
        os.fchmod(descriptor, mode)
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temporary, path)
        directory_fd = os.open(path.parent, os.O_DIRECTORY)
        try:
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
    finally:
        if temporary.exists():
            temporary.unlink()


def validate_backup_dir(path: Path, owner: tuple[int, int]) -> None:
    if not path.exists():
        try:
            path.mkdir(mode=0o700)
        except OSError as error:
            raise HstsError("BACKUP_DIR_CREATE_FAILED") from error
    metadata = path.lstat()
    if stat.S_ISLNK(metadata.st_mode) or not stat.S_ISDIR(metadata.st_mode):
        raise HstsError("BACKUP_DIR_NOT_DIRECTORY")
    if (metadata.st_uid, metadata.st_gid) != owner:
        raise HstsError("BACKUP_DIR_OWNER_MISMATCH")
    if stat.S_IMODE(metadata.st_mode) != 0o700:
        raise HstsError("BACKUP_DIR_PERMISSION_MISMATCH")


def validate_hsts_source(source: str) -> str:
    """Return the exact two-header update, rejecting policy or block drift."""
    lowered = source.lower()
    if "includesubdomains" in lowered or "preload" in lowered:
        raise HstsError("UNEXPECTED_HSTS_DIRECTIVE")
    if source.count(OLD_HEADER) != 2 or source.count(NEW_HEADER) != 0:
        raise HstsError("HSTS_TARGET_VALUE_COUNT_MISMATCH")
    if source.count("add_header Strict-Transport-Security") != 2:
        raise HstsError("HSTS_HEADER_COUNT_MISMATCH")
    for host in TARGET_HOSTS:
        marker = f"server_name {host};"
        if source.count(marker) != 1:
            raise HstsError("TARGET_SERVER_BLOCK_MISMATCH")
        start = source.index(marker)
        next_server = source.find("\n    server {", start + len(marker))
        block = source[start:] if next_server == -1 else source[start:next_server]
        if block.count(OLD_HEADER) != 1:
            raise HstsError("TARGET_HSTS_BLOCK_MISMATCH")
    updated = source.replace(OLD_HEADER, NEW_HEADER)
    if updated.count(NEW_HEADER) != 2 or updated.count(OLD_HEADER) != 0:
        raise HstsError("HSTS_REWRITE_MISMATCH")
    return updated


def write_receipt(path: Path, receipt: dict[str, object], owner: tuple[int, int]) -> str:
    atomic_write(path, (json.dumps(receipt, sort_keys=True) + "\n").encode("utf-8"), owner, 0o600)
    return str(path)


def backup_name(config: Path) -> str:
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    return f"{config.name}.{stamp}.{os.getpid()}.pre-hsts"


def restore_and_verify(config: Path, original: bytes, original_stat: os.stat_result,
                       nginx_binary: str) -> dict[str, object]:
    atomic_write(config, original, (original_stat.st_uid, original_stat.st_gid), stat.S_IMODE(original_stat.st_mode))
    return command_result([nginx_binary, "-t", "-c", str(config)])


def perform_update(*, config: Path, backup_dir: Path, actual_host: str, expected_sha256: str,
                   nginx_binary: str, systemctl_binary: str,
                   backup_owner: tuple[int, int] = (0, 0)) -> dict[str, object]:
    """Perform one guarded update; injectable paths/commands are for offline tests only."""
    if actual_host != EXPECTED_HOST:
        raise HstsError("HOST_MISMATCH")
    original, original_stat = read_regular_file(config)
    if sha256_bytes(original) != expected_sha256:
        raise HstsError("CONFIG_SHA256_MISMATCH")
    try:
        updated = validate_hsts_source(original.decode("utf-8"))
    except UnicodeDecodeError as error:
        raise HstsError("CONFIG_NOT_UTF8") from error
    validate_backup_dir(backup_dir, backup_owner)

    backup = backup_dir / backup_name(config)
    atomic_write(backup, original, backup_owner, 0o600)
    if sha256_bytes(backup.read_bytes()) != expected_sha256:
        raise HstsError("BACKUP_SHA256_MISMATCH")
    original_owner = (original_stat.st_uid, original_stat.st_gid)
    original_mode = stat.S_IMODE(original_stat.st_mode)
    atomic_write(config, updated.encode("utf-8"), original_owner, original_mode)
    candidate_test = command_result([nginx_binary, "-t", "-c", str(config)])
    receipt_path = backup.with_suffix(backup.suffix + ".receipt.json")

    if candidate_test["exitCode"] != 0:
        restored_test = restore_and_verify(config, original, original_stat, nginx_binary)
        receipt = {
            "task": TASK, "result": "FAILED", "reason": "NGINX_TEST_FAILED_RESTORED",
            "backup": str(backup), "candidateNginxTest": candidate_test,
            "diskRestore": "completed", "restoredConfigNginxTest": restored_test,
            "runtimeState": "unchanged_not_reloaded",
        }
        receipt["receipt"] = str(receipt_path)
        write_receipt(receipt_path, receipt, backup_owner)
        raise HstsError("NGINX_TEST_FAILED_RESTORED", receipt)

    initial_reload = command_result([systemctl_binary, "reload", "nginx"])
    if initial_reload["exitCode"] != 0:
        restored_test = restore_and_verify(config, original, original_stat, nginx_binary)
        rollback_reload = command_result([systemctl_binary, "reload", "nginx"]) if restored_test["exitCode"] == 0 else {
            "exitCode": None, "stdout": "", "stderr": "not_run_restored_config_test_failed",
        }
        receipt = {
            "task": TASK, "result": "FAILED", "reason": "NGINX_RELOAD_FAILED_RESTORED",
            "backup": str(backup), "candidateNginxTest": candidate_test,
            "initialReload": initial_reload, "diskRestore": "completed",
            "restoredConfigNginxTest": restored_test, "rollbackReload": rollback_reload,
            "runtimeState": "not_independently_verified_after_failed_initial_reload",
        }
        receipt["receipt"] = str(receipt_path)
        write_receipt(receipt_path, receipt, backup_owner)
        raise HstsError("NGINX_RELOAD_FAILED_RESTORED", receipt)

    receipt = {
        "task": TASK, "result": "APPLIED", "host": EXPECTED_HOST, "config": str(config),
        "previousSha256": expected_sha256, "updatedSha256": sha256_bytes(config.read_bytes()),
        "backup": str(backup), "hsts": {"from": 604800, "to": 15552000, "targets": list(TARGET_HOSTS)},
        "candidateNginxTest": candidate_test, "initialReload": initial_reload,
        "runtimeState": "not_independently_verified",
    }
    receipt["receipt"] = str(receipt_path)
    write_receipt(receipt_path, receipt, backup_owner)
    return receipt


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Guarded local HSTS update; no remote caller.")
    parser.add_argument("--execute", action="store_true", help="perform the fixed-target local update")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if not args.execute:
        print(json.dumps({"task": TASK, "result": "DRY_RUN_REFUSED", "reason": "--execute_required"}, sort_keys=True))
        return 2
    if os.geteuid() != 0:
        print(json.dumps({"task": TASK, "result": "REFUSED", "reason": "root_required"}, sort_keys=True))
        return 2
    hostname = socket.gethostname().split(".", 1)[0]
    try:
        receipt = perform_update(
            config=CONFIG_PATH, backup_dir=BACKUP_DIR, actual_host=hostname,
            expected_sha256=EXPECTED_SHA256, nginx_binary=NGINX_BIN, systemctl_binary=SYSTEMCTL_BIN,
        )
    except HstsError as error:
        print(json.dumps({"task": TASK, "result": "FAILED", "reason": error.code, "evidence": error.evidence}, sort_keys=True))
        return 1
    print(json.dumps(receipt, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
