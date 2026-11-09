# Local deepmerge security backport

This private package replaces the build-only `deepmerge@4.3.1` transitively
loaded by `@rollup/plugin-node-resolve@16.0.3`. It is not an upstream release.

- Upstream package: `deepmerge@4.3.1`
- Upstream npm integrity: `sha512-3sUqbMEc77XqpdNO7FRyRog+eW3ph+GYCbj+rK+uYyRMuwsVy0rMiVtPn+QJlKFvWP/1PYpapqYn0Me2knFn+A==`
- Advisory: [GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4)
- Affected upstream source: [index.js lines 39–60](https://github.com/TehShrike/deepmerge/blob/5b87756a5671635679001cbac72aa42f23472c81/index.js#L39-L60)

The backport rejects `__proto__`, `constructor`, and `prototype` before both
copy/merge loops and writes accepted keys with `Object.defineProperty`, so a
null-prototype input cannot invoke the `__proto__` setter on the returned
object. The patch is intentionally local until upstream publishes a fixed
release. `tests/vendor-deepmerge.test.ts` covers the published 4.3.1 bypass and
the build plugin's ordinary merge behavior.
