---
'@akli-dev/ui': minor
---

Add `Skeleton`: a block that stands in for content still on its way, holding its space so nothing moves when the content arrives. Shapes are `rect`, `circle` and `text` (exactly one line of the surrounding font). It's always hidden from assistive tech, and its fill fades in after a short delay so fast loads don't flash. See the Skeleton docs page for where skeletons go.

Add `--color-skeleton-base` and `--color-skeleton-highlight` tokens (light and dark), and point the shared `.shimmer` at them. The shimmer was close to invisible because its old highlight was a translucent wash. Apps with their own copy of `.shimmer` (e.g. personal-website's `ProcessingPlaceholder`) only get the stronger shimmer once that copy uses the new tokens.
