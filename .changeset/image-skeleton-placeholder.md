---
'@akli-dev/ui': minor
---

`Image` with the default `placeholder="empty"` now shows a full-frame `Skeleton` while it loads, in place of the small box with an image icon, so a loading image matches the rest of the loading UI. Skeleton's delayed fade-in means cached and fast loads never flash it. Nothing changes in the API, and `placeholder="blur"`, the error state and the loaded fade-in look the same as before.
