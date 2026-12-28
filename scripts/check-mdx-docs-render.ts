// Fails CI when a standalone MDX docs page (not attached to any .stories.tsx,
// e.g. .storybook/Accessibility.mdx) throws while rendering. @storybook/test-runner
// only generates tests from .stories.@(ts|tsx) exports, so these pages are
// structurally invisible to it (see ci.yml's comment, issue #28). This reads
// storybook-static/index.json for entries tagged `unattached-mdx` — Storybook's
// own marker for exactly this case — and, for each, drives a Playwright page
// through Storybook's public channel protocol (the same one test-runner and
// the Storybook UI use) to render it and observe a pass/fail event. A page
// that renders but still shows GFM syntax as literal text (a pipe table left
// as a paragraph, because remark-gfm dropped out of the MDX pipeline, see
// issue #90) fails too.

import process from "node:process";

import { waitForPageReady } from "@storybook/test-runner";
import { chromium, type Page } from "playwright";
import {
  DOCS_RENDERED,
  SET_CURRENT_STORY,
  STORY_ERRORED,
  STORY_MISSING,
  STORY_THREW_EXCEPTION,
} from "storybook/internal/core-events";

interface StorybookIndexEntry {
  id: string;
  title: string;
  name: string;
  type: string;
  importPath: string;
  tags: string[];
}

interface StorybookIndex {
  entries: Record<string, StorybookIndexEntry>;
}

interface RenderResult {
  outcome:
    | "docsRendered"
    | "storyThrewException"
    | "storyErrored"
    | "storyMissing"
    | "rawGfmTable"
    | "no-channel"
    | "timeout";
  errorMessage?: string;
}

const STORYBOOK_URL = process.env.STORYBOOK_URL ?? "http://127.0.0.1:6006";
const RENDER_TIMEOUT_MS = Number(process.env.MDX_DOCS_RENDER_TIMEOUT_MS ?? 15_000);
const CHANNEL_POLL_TIMEOUT_MS = 5_000;
const RAW_TABLE_EXCERPT_CHARS = 80;

// A GFM table's delimiter row, e.g. `| --- | :--: |`. Only an unparsed table
// leaves one of these in a rendered paragraph's text.
const GFM_TABLE_DELIMITER_ROW = /\|\s*:?-{3,}:?\s*\|/;

const isStorybookIndex = (value: unknown): value is StorybookIndex =>
  typeof value === "object" &&
  value !== null &&
  "entries" in value &&
  typeof value.entries === "object" &&
  value.entries !== null;

const isUnattachedMdxDocsEntry = (entry: StorybookIndexEntry): boolean =>
  entry.type === "docs" && entry.tags.includes("unattached-mdx");

const fetchIndex = async (): Promise<StorybookIndex> => {
  const url = new URL("index.json", STORYBOOK_URL).toString();
  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(
      `Could not reach the Storybook build at ${url}. Is it built and served (\`pnpm build-storybook\` + a static server on STORYBOOK_URL)?`,
      { cause: error },
    );
  }
  if (!response.ok) {
    throw new Error(`Fetching ${url} failed: ${response.status} ${response.statusText}`);
  }
  const index: unknown = await response.json();
  if (!isStorybookIndex(index)) {
    throw new Error(`${url} is not a Storybook index: it has no \`entries\` object`);
  }
  return index;
};

const renderDocsEntry = async (page: Page, storyId: string): Promise<RenderResult> => {
  const iframeUrl = new URL("iframe.html", STORYBOOK_URL).toString();
  await page.goto(iframeUrl, { waitUntil: "load" });
  await waitForPageReady(page);

  return page.evaluate(
    async ({ pageStoryId, timeoutMs, channelPollTimeoutMs, events }) => {
      const channelReady = async () => {
        const start = Date.now();
        while (Date.now() - start < channelPollTimeoutMs) {
          if (globalThis.__STORYBOOK_ADDONS_CHANNEL__) return true;
          // oxlint-disable-next-line no-await-in-loop
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return false;
      };

      const channel = (await channelReady()) ? globalThis.__STORYBOOK_ADDONS_CHANNEL__ : undefined;
      if (!channel) {
        return { outcome: "no-channel" } as const;
      }

      const stringField = (value: unknown, key: string): string | undefined => {
        if (typeof value !== "object" || value === null) return undefined;
        const field: unknown = Reflect.get(value, key);
        return typeof field === "string" ? field : undefined;
      };

      return new Promise<RenderResult>((resolve) => {
        let settled = false;
        const listeners: Record<string, (...args: unknown[]) => void> = {};
        const cleanup = () => {
          Object.entries(listeners).forEach(([eventName, listener]) =>
            channel.off(eventName, listener),
          );
        };
        const settle = (result: RenderResult) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(result);
        };

        listeners[events.docsRendered] = () => settle({ outcome: "docsRendered" });
        listeners[events.storyThrewException] = (error: unknown) => {
          settle({
            outcome: "storyThrewException",
            errorMessage: `${stringField(error, "name") ?? "Error"}: ${stringField(error, "message") ?? String(error)}`,
          });
        };
        listeners[events.storyErrored] = (data: unknown) => {
          settle({
            outcome: "storyErrored",
            errorMessage:
              stringField(data, "description") ??
              stringField(data, "title") ??
              JSON.stringify(data),
          });
        };
        listeners[events.storyMissing] = (id: unknown) => {
          if (id === pageStoryId) settle({ outcome: "storyMissing" });
        };

        Object.entries(listeners).forEach(([eventName, listener]) =>
          channel.on(eventName, listener),
        );

        setTimeout(() => settle({ outcome: "timeout" }), timeoutMs);

        channel.emit(events.setCurrentStory, { storyId: pageStoryId, viewMode: "docs" });
      });
    },
    {
      pageStoryId: storyId,
      timeoutMs: RENDER_TIMEOUT_MS,
      channelPollTimeoutMs: CHANNEL_POLL_TIMEOUT_MS,
      events: {
        docsRendered: DOCS_RENDERED,
        storyThrewException: STORY_THREW_EXCEPTION,
        storyErrored: STORY_ERRORED,
        storyMissing: STORY_MISSING,
        setCurrentStory: SET_CURRENT_STORY,
      },
    },
  );
};

const findRawGfmTables = (page: Page): Promise<string[]> =>
  page.$$eval(
    "#storybook-docs p",
    (paragraphs, { delimiterRow, excerptChars }) =>
      paragraphs
        .map((paragraph) => paragraph.textContent ?? "")
        .filter((text) => delimiterRow.test(text))
        .map((text) => text.trim().slice(0, excerptChars)),
    {
      delimiterRow: GFM_TABLE_DELIMITER_ROW,
      excerptChars: RAW_TABLE_EXCERPT_CHARS,
    },
  );

const checkDocsEntry = async (page: Page, storyId: string): Promise<RenderResult> => {
  const rendered = await renderDocsEntry(page, storyId);
  if (rendered.outcome !== "docsRendered") return rendered;

  const rawTables = await findRawGfmTables(page);
  if (rawTables.length === 0) return rendered;
  return {
    outcome: "rawGfmTable",
    errorMessage: `GFM table left as literal text (is remark-gfm enabled?): ${rawTables.join(" / ")}`,
  };
};

const main = async () => {
  const index = await fetchIndex();
  const entries = Object.values(index.entries).filter(isUnattachedMdxDocsEntry);

  if (entries.length === 0) {
    console.log("check:mdx-docs: no standalone MDX docs entries found (nothing to check).");
    return;
  }

  console.log(
    `check:mdx-docs: checking ${entries.length} standalone MDX docs ${entries.length === 1 ? "page" : "pages"}: ${entries.map((e) => e.id).join(", ")}`,
  );

  const browser = await chromium.launch();
  let outcomes: {
    entry: StorybookIndexEntry;
    result: RenderResult;
    consoleErrors: string[];
  }[];

  try {
    outcomes = await Promise.all(
      entries.map(async (entry) => {
        const page = await browser.newPage();
        const consoleErrors: string[] = [];
        page.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        });
        page.on("pageerror", (error) => consoleErrors.push(error.message));

        try {
          const result = await checkDocsEntry(page, entry.id);
          return { entry, result, consoleErrors };
        } finally {
          await page.close();
        }
      }),
    );
  } finally {
    await browser.close();
  }

  for (const { entry, result, consoleErrors } of outcomes) {
    if (result.outcome === "docsRendered") {
      console.log(`  ok   ${entry.id} (${entry.importPath})`);
    } else {
      console.error(`  FAIL ${entry.id} (${entry.importPath}) — ${result.outcome}`);
      if (result.errorMessage) console.error(`       ${result.errorMessage}`);
      if (consoleErrors.length > 0) {
        console.error(`       console errors during render:`);
        consoleErrors.forEach((line) => console.error(`         ${line}`));
      }
    }
  }

  const failures = outcomes
    .filter(({ result }) => result.outcome !== "docsRendered")
    .map(({ entry }) => entry);

  if (failures.length > 0) {
    console.error(
      `\ncheck:mdx-docs: ${failures.length} of ${entries.length} standalone MDX docs page(s) failed to render cleanly:\n` +
        failures.map((entry) => `  - ${entry.id} (${entry.importPath})`).join("\n"),
    );
    process.exit(1);
  }

  console.log(
    `check:mdx-docs: all ${entries.length} standalone MDX docs page(s) rendered cleanly.`,
  );
};

main().catch((error) => {
  console.error("check:mdx-docs: unexpected failure");
  console.error(error);
  process.exit(1);
});
