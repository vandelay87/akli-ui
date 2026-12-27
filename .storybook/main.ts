import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

// Story files live co-located with their component, matching this repo's
// existing Component.tsx / Component.test.tsx / Component.module.css
// convention: src/components/<Name>/<Name>.stories.tsx.
//
// Accessibility.mdx is a standalone (not component-attached) docs page —
// it isn't about one component, so it doesn't belong co-located under
// src/components/. It lives in .storybook/ instead, alongside this file,
// to make clear it's Storybook-only documentation rather than package
// source (unlike src/, .storybook/ is never part of the published
// dist/ — see package.json's "files" and vite.config.ts's explicit
// build.lib entry map, neither of which glob .storybook/ or pick up
// .mdx files). The first glob below only matches *.stories.@(ts|tsx),
// so it wouldn't pick this file up on its own — hence the second entry.
const config: StorybookConfig = {
  stories: ["../src/components/**/*.stories.@(ts|tsx)", "../.storybook/*.mdx"],
  addons: [
    // Controls, actions, viewport, backgrounds, and the interactions
    // debugger all now ship in Storybook 10's `storybook` core package
    // itself (see node_modules/storybook/README.md) — there is no
    // separate `@storybook/addon-essentials` for this version. Only docs
    // and a11y remain opt-in addons.
    //
    // MDX (v2+) dropped GitHub-Flavored Markdown, so without remark-gfm a
    // pipe table in an .mdx page (e.g. Accessibility.mdx's Quick
    // reference) compiles to one paragraph of literal `|` text. See
    // issue #90; `check:mdx-docs` fails if that ever happens again.
    {
      name: "@storybook/addon-docs",
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: { remarkPlugins: [remarkGfm] },
        },
      },
    },
    "@storybook/addon-a11y",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  // Storybook's own favicon/manifest, served from the site root in
  // storybook-static/ — kept out of the root public/ dir so these never
  // ship inside the published @akli-dev/ui npm package.
  staticDirs: ["./public"],
  // No manual alias config here (@components/@hooks) and no `viteFinal`
  // importing vite.config.ts: @storybook/builder-vite already auto-loads
  // and merges this package's own root vite.config.ts (via Vite's
  // `loadConfigFromFile`, called internally by builder-vite's
  // `commonConfig()` — see node_modules/@storybook/builder-vite/dist/
  // index.js) before applying this file's config on top. That merge
  // brings in vite.config.ts's `resolve.alias` for free — verified by
  // reading builder-vite's source, and confirmed live: `Header`/`Footer`/
  // `Image`/`Grid` (which import via `@components`/`@hooks`) render fine
  // in the a11y/Docs panels without any alias config in this file.
  //
  // The same auto-merge also pulls in vite.config.ts's `dts()` plugin
  // (unplugin-dts) — appropriate for `vite build`'s dist/ output, useless
  // for Storybook's own build (it was emitting a stray declaration-file
  // tree into storybook-static/ until this `viteFinal` filtered it back
  // out below). Exact match, not a substring/case-insensitive check:
  // unplugin-dts registers exactly one Vite plugin under the stable,
  // hardcoded literal name 'unplugin-dts' (verified in
  // node_modules/unplugin-dts/dist/shared/unplugin-dts.*.mjs) — a looser
  // match would also silently swallow any unrelated future plugin whose
  // name happens to contain "dts".
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = viteConfig.plugins?.filter((plugin) => {
      if (!plugin || !("name" in plugin)) return true;
      return plugin.name !== "unplugin-dts";
    });
    return viteConfig;
  },
};

export default config;
