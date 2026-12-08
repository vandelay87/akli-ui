---
'@akli-dev/ui': patch
---

`Header` now keeps `--header-height` updated even if its `<header>` element mounts late or is replaced, for example by a wrapper, a `key` or a conditional added above it. Before, the height was only measured on the first element it found. Nothing changes for current consumers. The `--header-height` contract is now documented on `Header`'s docs page.
