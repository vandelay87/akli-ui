---
'@akli-dev/ui': major
---

Removed `placeholder` and `blurDataURL` from `<Image>`. The Skeleton is now the only Image placeholder. No replacement is needed: delete the props wherever you pass them. The automatic blur preview downloaded the full image a second time from any CDN that ignores its `?w=10&h=10&blur=10&q=1` query, and no consumer used it. The unused global `shimmer` @keyframes is also gone from the package stylesheet. `Skeleton` uses `shimmerSweep`, which stays.
