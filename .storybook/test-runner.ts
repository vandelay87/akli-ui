import { getStoryContext, type TestRunnerConfig } from "@storybook/test-runner";

// Forces a theme global before each story's a11y check, driven by
// STORYBOOK_A11Y_THEME so CI can gate multiple themes off one build (see
// ci.yml). A `--url ?globals=...` flag doesn't work — test-runner rebuilds
// each story's URL from scratch, dropping any query-string globals — so the
// theme is applied by emitting Storybook's own 'updateGlobals' channel event
// (the same event the toolbar switcher uses). Re-emitting before every story
// raced with test-runner's per-story navigation, so it's applied once per
// page via an in-page flag.
const preVisit: TestRunnerConfig["preVisit"] = async (page, context) => {
  // A story with `parameters.reducedMotion: true` is rendered (and its play
  // function run) under prefers-reduced-motion: reduce. Reset in postVisit,
  // since the page is reused across stories.
  const { parameters } = await getStoryContext(page, context);
  if (parameters.reducedMotion) {
    await page.emulateMedia({ reducedMotion: "reduce" });
  }

  const theme = process.env.STORYBOOK_A11Y_THEME;
  if (!theme) return;

  await page.evaluate((pageTheme) => {
    if (globalThis.__a11yThemeSet) return;
    globalThis.__a11yThemeSet = true;
    const channel = globalThis.__STORYBOOK_ADDONS_CHANNEL__;
    if (!channel) throw new Error("Storybook's preview channel is not available");
    channel.emit("updateGlobals", {
      globals: { theme: pageTheme },
    });
  }, theme);
};

const postVisit: TestRunnerConfig["postVisit"] = async (page) => {
  await page.emulateMedia({ reducedMotion: null });
};

const config: TestRunnerConfig = { preVisit, postVisit };

export default config;
