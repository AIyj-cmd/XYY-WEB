# XYY-20261109-01 — Terra Web final caller binding

- No package was rebuilt. The independently reviewed archive remains 390867541 bytes, SHA `22f104fd126a3dc8dff65f1e92005aac2168e2bf7d28ed320e3a4af0c58a398b`, release `20261109T070245Z-aa49230`.
- CMS post-execution Web preflight and protected snapshot match every existing production caller parameter: l4/target, current release, web.env identity, Node/npm, service identities and capacity. Therefore the original caller hashes remain frozen rather than creating equivalent duplicate callers.
- Final local freeze: `terra-web-final/web-caller-freeze-after-cms.json`. It binds the fresh fact hashes and every upload/stage/check/apply/rollback caller hash. `stream-upload.py --dry-run` passed locally with `executed:false`; no SSH, upload or deployment occurred.
