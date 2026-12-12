# @akli-dev/ui

## 3.0.0

### Major Changes

- [#120](https://github.com/vandelay87/akli-ui/pull/120) [`bbb1cfc`](https://github.com/vandelay87/akli-ui/commit/bbb1cfcf16d291ae31fec559d450979146b1eb67) Thanks [@vandelay87](https://github.com/vandelay87)! - Removed `placeholder` and `blurDataURL` from `<Image>`. The Skeleton is now the only Image placeholder. No replacement is needed: delete the props wherever you pass them. The automatic blur preview downloaded the full image a second time from any CDN that ignores its `?w=10&h=10&blur=10&q=1` query, and no consumer used it. The unused global `shimmer` @keyframes is also gone from the package stylesheet. `Skeleton` uses `shimmerSweep`, which stays.

### Minor Changes

- [#118](https://github.com/vandelay87/akli-ui/pull/118) [`195150e`](https://github.com/vandelay87/akli-ui/commit/195150ee5372fad3a14ee859df048849f9456446) Thanks [@vandelay87](https://github.com/vandelay87)! - `Image`'s loading placeholder is now a full-frame `Skeleton` in place of the small box with an image icon, so the space an image holds while it loads matches the rest of the loading UI. Skeleton's delayed fade-in means cached and fast loads never flash it, in browsers with `@starting-style` (Safari 17.5+, Firefox 129+). Older browsers show the fill straight away. The error state and the loaded fade-in look the same as before.

### Patch Changes

- [#116](https://github.com/vandelay87/akli-ui/pull/116) [`d9b6fe4`](https://github.com/vandelay87/akli-ui/commit/d9b6fe428ccd90e72c8e87cc1b1fbf8ba7b0eb48) Thanks [@vandelay87](https://github.com/vandelay87)! - `Header` now keeps `--header-height` updated even if its `<header>` element mounts late or is replaced, for example by a wrapper, a `key` or a conditional added above it. Before, the height was only measured on the first element it found. Nothing changes for current consumers. The `--header-height` contract is now documented on `Header`'s docs page.

## 2.5.0

### Minor Changes

- [#110](https://github.com/vandelay87/akli-ui/pull/110) [`c88d068`](https://github.com/vandelay87/akli-ui/commit/c88d068eb32df2ec647315eabeab3ea7a1ee9314) Thanks [@vandelay87](https://github.com/vandelay87)! - Add `Skeleton`: a block that stands in for content still on its way, holding its space so nothing moves when the content arrives. Shapes are `rect`, `circle` and `text` (exactly one line of the surrounding font). It's always hidden from assistive tech, and its fill fades in after a short delay so fast loads don't flash. See the Skeleton docs page for where skeletons go.
  
  Add `--color-skeleton-base` and `--color-skeleton-highlight` tokens (light and dark), and point the shared `.shimmer` at them. The shimmer was close to invisible because its old highlight was a translucent wash. Apps with their own copy of `.shimmer` (e.g. personal-website's `ProcessingPlaceholder`) only get the stronger shimmer once that copy uses the new tokens.

### Patch Changes

- [#104](https://github.com/vandelay87/akli-ui/pull/104) [`1b947d8`](https://github.com/vandelay87/akli-ui/commit/1b947d80313c667794b6e062819fca01f0c40f89) Thanks [@vandelay87](https://github.com/vandelay87)! - `bootstrapTheme()` now injects its script as the first element of `<head>` regardless of plugin order. Previously, listing `preloadFonts()` (or any other plugin that prepends to `<head>`) after it pushed the font preload above the theme bootstrap.

## 2.4.0

### Minor Changes

- [#101](https://github.com/vandelay87/akli-ui/pull/101) [`bae69eb`](https://github.com/vandelay87/akli-ui/commit/bae69eb32c88af3bdf3b2e9ca11a293a8b661af6) Thanks [@vandelay87](https://github.com/vandelay87)! - Add `bootstrapTheme()` to `@akli-dev/ui/vite-plugin`, which inlines `themeBootstrapScript` as the first element of the consumer's `index.html` `<head>` in both `vite dev` and `vite build`.

## 2.3.0

### Minor Changes

- [#98](https://github.com/vandelay87/akli-ui/pull/98) [`69be54d`](https://github.com/vandelay87/akli-ui/commit/69be54dc5b97ebedb963e3abb14b79411a1d4f1e) Thanks [@vandelay87](https://github.com/vandelay87)! - New `themeBootstrapScript` export: an inline script for an SSR consumer's `<head>` that applies the saved theme (falling back to the system theme) before first paint, using the same rules as `ThemeToggle`. The `Theme` type is now exported. `ThemeToggle` no longer throws when storage is blocked: the theme still switches, it just isn't remembered.

## 2.2.0

### Minor Changes

- [#95](https://github.com/vandelay87/akli-ui/pull/95) [`7b30154`](https://github.com/vandelay87/akli-ui/commit/7b301542726cbf1f59d750e587c1696658e62dea) Thanks [@vandelay87](https://github.com/vandelay87)! - `Image` now forwards undeclared native `<img>` props (`id`, `width`, `height`, `data-*`, …) and merges a `style` prop with its own object-fit styles. `onLoad` and `onError` receive the native event. A changed `src` now resets the image to its loading state instead of keeping the previous image or error. The blur placeholder URL is valid for a `src` that already has a query string. Lazy images render immediately with native `loading="lazy"` instead of waiting for an IntersectionObserver, and `lazy={false}` now renders `loading="eager"`.

## 2.1.2

### Patch Changes

- [#84](https://github.com/vandelay87/akli-ui/pull/84) [`c614ba1`](https://github.com/vandelay87/akli-ui/commit/c614ba18445591118d146953c49411f6bdc3d1e1) Thanks [@vandelay87](https://github.com/vandelay87)! - Mark the `iconUploadCloud`, `iconAddImage`, and `iconReplace` glyphs `aria-hidden="true"`, matching every other glyph, so screen readers skip them as decorative.

## 2.1.1

### Patch Changes

- [#74](https://github.com/vandelay87/akli-ui/pull/74) [`7ffb8c1`](https://github.com/vandelay87/akli-ui/commit/7ffb8c14ee2bcc6abed4a3300b80d14441d34f2b) Thanks [@vandelay87](https://github.com/vandelay87)! - Fix `Image`'s priority preload link to carry the same `srcSet`/`sizes` (including the default responsive fallback) as the rendered `<img>`, so the browser preloads the resource it actually uses instead of logging an unused-preload warning.

## 2.1.0

### Minor Changes

- [#70](https://github.com/vandelay87/akli-ui/pull/70) [`63c0798`](https://github.com/vandelay87/akli-ui/commit/63c0798d4ba871bcafb08926c542e7b6f01dbd7e) Thanks [@vandelay87](https://github.com/vandelay87)! - Add rotateIcon prop to Link, for icon glyphs that need a static rotation independent of the hover nudge direction.

## 2.0.0

### Major Changes

- [#62](https://github.com/vandelay87/akli-ui/pull/62) [`f6075c4`](https://github.com/vandelay87/akli-ui/commit/f6075c4e8e3d0bd780e6d330921292e1cc647aa9) Thanks [@vandelay87](https://github.com/vandelay87)! - CSS now ships per-component instead of one global stylesheet. Previously, `dist/index.css` bundled every component's compiled styles into a single file, so `import { Button } from '@akli-dev/ui'` shipped `Button`'s CSS plus every other component's CSS an app never rendered. As of this release, each component's own compiled JS carries an import for only its own CSS, so a consumer's bundler tree-shakes unused component CSS the same way it already tree-shook unused component JS — `import { Button } from '@akli-dev/ui'` now ships only `Button`'s styles, plus any CSS it genuinely shares with other components. This makes bundles smaller for any consumer that uses only a subset of the package's components.

  **Consumer-facing contract change:** `@akli-dev/ui/index.css` is no longer a required import. It still exists and is still exported at that path, but now contains only global keyframe animations (used by components like `Loading`'s spinner) rather than per-component styles.

  - A new setup needs only two CSS imports:

    ```ts
    import '@akli-dev/ui/fonts.css'
    import '@akli-dev/ui/tokens.css'
    ```

  - An existing consumer already importing `@akli-dev/ui/index.css` doesn't need to change anything — the import still resolves and nothing breaks. It's just smaller now (global keyframes only), since the per-component styles it used to carry now travel alongside each component's own JS import instead.

  See the README's "Required CSS imports" and "Migrating from v1" sections for the full updated setup.

## 1.0.0

### Major Changes

- [#30](https://github.com/vandelay87/akli-ui/pull/30) [`435d653`](https://github.com/vandelay87/akli-ui/commit/435d6539cf477643587501280e485b4b6ddd22f9) Thanks [@vandelay87](https://github.com/vandelay87)! - Initial release of `@akli-dev/ui`: shared React components, design tokens, and fonts extracted from personal-website, with Storybook as the interactive component catalog.
