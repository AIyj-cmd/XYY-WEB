# Local picomatch mitigation for CVE-2026-112366

This directory retains the runtime files and MIT license from the official
picomatch 4.0.7 npm tarball. The manifest records the original tarball integrity
and parser SHA-256. The lockfile resolves all consumers to this local copy,
including `anymatch` 3.1.3, which previously resolved picomatch 2.3.2.

The parser rejects repeating extglob operators before compiling them. This
intentionally disables the two repeating extglob forms, including simple
repetitions. Ordinary globs, globstars, braces and other extglob forms keep their
upstream behavior.

`npm audit` does not assess local file packages against registry advisories.
The security regression tests check the installed parser hash, dependency
resolution and glob behavior, including the `anymatch` integration. Recheck the
dependency tree and restore registry dependencies once a supported upstream fix
is available.

https://github.com/advisories/GHSA-fc5q-39xc-vjpf
