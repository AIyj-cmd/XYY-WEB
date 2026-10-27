# XYY-20261027-03 Directus 12.5.0 image editor patch

This R4 bundle applies only to a clean Directus `v12.5.0` source tree with App `18.1.0`. It keeps the native `input-rich-text-html` field interface and adds multi-file/library image selection, batch insertion at the preserved cursor, a cursor-anchored image button, and record/version-scoped insertion guards. It affects every field using Directus's native rich-text HTML interface, not only news fields.

`apply.sh` refuses a target whose package version or four original file hashes do not exactly match. It does not install dependencies, start a server, call a CMS API, or alter a database.

```bash
cms/directus-12.5.0/apply.sh /absolute/path/to/directus-12.5.0
```

## Reproducible local setup

Use Node `22` and pnpm `10.27.0`. From a complete official source archive, install the App's filtered workspace dependencies and build its dependency packages before running the App tests. Do not use this setup against a real CMS.

```bash
corepack prepare pnpm@10.27.0 --activate
pnpm --filter '@directus/app...' install --frozen-lockfile --ignore-scripts
pnpm --filter '@directus/app^...' --workspace-concurrency=2 -r build
```

For the isolated batch behavior test, copy the portable fixture into the target App source while removing its `.fixture` suffix, run the native tests, then remove that copied test file. The fixture uses ordinary package imports and the target App's `@/` alias; it contains no workspace-specific path.

```bash
cp cms/directus-12.5.0/use-image-batch.test.ts.fixture \
  /absolute/path/to/directus-12.5.0/app/src/interfaces/input-rich-text-html/xyy-image-batch.test.ts
cd /absolute/path/to/directus-12.5.0/app
pnpm test app/src/interfaces/input-rich-text-html/composables/use-image.test.ts \
  app/src/interfaces/input-rich-text-html/drawers/image-drawer.test.ts \
  app/src/interfaces/input-rich-text-html/toolbar/menus/image-bubble-menu.test.ts \
  app/src/interfaces/input-rich-text-html/document-identity.test.ts \
  app/src/interfaces/input-rich-text-html/xyy-image-batch.test.ts
node --max-old-space-size=4096 ./node_modules/vue-tsc/bin/vue-tsc.js --noEmit
```

The batch test covers insertion order, a distinct undo/redo boundary after text entry, cancel cleanup, and delayed insertion rejection after a document switch or disabled editor. The native drawer test verifies the actual multiple-selection prop; the BubbleMenu test verifies the plugin container is removed from the Tab order while the named image button remains usable. The identity test mounts the actual rich-text interface and covers same-HTML primary-key, collection, and new-draft-version switches, including stale prior-drawer events.

Cancelling insertion clears only the pending editor selection. Successfully uploaded files remain in the Directus file library, matching native upload semantics. This package has no authenticated Studio, production CMS, permission, database, or deployment verification. Current full type checks are not green: the source tree and a clean official comparison both report the same 445 diagnostics; this package does not change TypeScript configuration, root dependencies, or diagnostic rules.
