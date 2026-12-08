---
'@akli-dev/ui': minor
---

`Image`'s default placeholder (`placeholder="empty"`) is now a full-frame `Skeleton` in place of the small box with an image icon, so the space an image holds while it loads matches the rest of the loading UI. Skeleton's delayed fade-in means cached and fast loads never flash it, in browsers with `@starting-style` (Safari 17.5+, Firefox 129+). Older browsers show the fill straight away. Nothing changes in the API, and `placeholder="blur"`, the error state and the loaded fade-in look the same as before.
