import type { Channel } from "storybook/internal/channels";

declare global {
  var __STORYBOOK_ADDONS_CHANNEL__: Channel | undefined;
  var __a11yThemeSet: boolean | undefined;
}
