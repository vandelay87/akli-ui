import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import Card from '../Card'
import Typography from '../Typography'
import Skeleton from './Skeleton'

// Play functions here measure real layout in the browser (run by
// @storybook/test-runner in CI). jsdom can't: it applies no CSS-module
// styles and drops aspect-ratio entirely.
const rectOf = (el: Element | null) => {
  if (!el) throw new Error('element to measure not found')
  return el.getBoundingClientRect()
}
const heightOf = (el: Element | null) => rectOf(el).height
const widthOf = (el: Element | null) => rectOf(el).width

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Stands in for content that is still on its way, holding that content's space so nothing moves when it arrives. It's a plain block: you arrange blocks to match your own content, and you choose their size.

**Skeleton or \`Loading\`?** Use a Skeleton when you know the shape of what's coming (a row, a card, a profile header). Use the loading indicator, \`Loading\`, when you don't (a route loading in, an auth check).

**Shapes.** \`rect\` fills its container's width: give it a \`height\` or an \`aspectRatio\`. \`circle\` needs one dimension. \`text\` is one line of the surrounding font tall, so wrap it in the same element and class as the real text and it will match exactly. For a paragraph, repeat \`text\` blocks and make the last one shorter.

**Accessibility.** A Skeleton is always hidden from assistive tech and announces nothing. The loading region keeps one status line on screen that says it's loading (e.g. \`<p role="status">Loading the leaderboard…</p>\`). Never put a Skeleton and a \`Loading\` in the same region.

**Motion.** The fill fades in after a short delay, so fast loads never flash a skeleton; the space is held from the first frame either way. Under reduced motion the sweep is still and the fill appears without fading.

## When to use / where it goes

There's no wrapper that skeletons a whole app. Each app adds skeletons one **loading boundary** at a time: wherever content waits on its own request or \`Suspense\` fallback.

- **Fold into the parent** when a child arrives with its parent. A detail page loaded in one request gets one page skeleton, not one per section.
- **Give it its own skeleton** when it loads separately, or is an item repeated across pages (e.g. a \`RecipeCardSkeleton\` next to \`RecipeCard\`, rendered by every grid that shows cards).
- **Build it from the real component's layout classes**, with Skeleton blocks in place of content, so sizes come from shared CSS and can't drift.
- **Copy only the big shapes:** outer size and major blocks (image, title, lines, avatar, button). Skip icons, separators and small details. The bar is "nothing moves when the content arrives", not "looks identical".

**Don't add a skeleton for:**

- Waits whose result has an unknown shape (route lazy-load, auth check). Use \`Loading\`.
- The page frame (header, footer, navigation), which renders straight away.
- An image whose data has already arrived. \`Image\`'s own placeholder covers it.
- User-triggered actions (submit, save). Use a loading indicator on the button.
- Content further down the page whose layout shift no one sees. Last priority, if ever.
`,
      },
    },
  },
  argTypes: {
    shape: { control: 'inline-radio', options: ['rect', 'circle', 'text'] },
  },
} satisfies Meta<typeof Skeleton>

export default meta

type Story = StoryObj<typeof meta>

export const Rect: Story = {
  args: { shape: 'rect', height: '2rem' },
  render: (args) => (
    <div data-testid="container" style={{ width: '300px' }}>
      <Skeleton {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('[data-testid="container"] > *')
    await expect(widthOf(block)).toBe(300)
    // Default radius is --radius-sm (6px).
    await expect(getComputedStyle(block!).borderTopLeftRadius).toBe('6px')
  },
}

export const RectWithAspectRatio: Story = {
  args: { shape: 'rect', width: '320px', aspectRatio: '16/9', radius: '0' },
  render: (args) => (
    <div data-testid="container">
      <Skeleton {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('[data-testid="container"] > *')
    await expect(heightOf(block)).toBe(180)
    // The caller's radius overrides the default.
    await expect(getComputedStyle(block!).borderTopLeftRadius).toBe('0px')
  },
}

export const Circle: Story = {
  args: { shape: 'circle', width: '2.5rem' },
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <span data-testid="by-width">
        <Skeleton {...args} />
      </span>
      <div data-testid="by-height">
        <Skeleton shape="circle" height="3rem" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const byWidth = canvasElement.querySelector('[data-testid="by-width"] > *')
    const byHeight = canvasElement.querySelector(
      '[data-testid="by-height"] > *'
    )
    await expect(heightOf(byWidth)).toBe(widthOf(byWidth))
    await expect(widthOf(byHeight)).toBe(heightOf(byHeight))
    await expect(heightOf(byHeight)).toBe(48)
  },
}

/** A `text` block is exactly one line of its font tall, in normal flow and
    inside a flex row, so it matches the real text beside it. */
export const Text: Story = {
  args: { shape: 'text', width: '60%' },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        <Typography variant="heading3" as="div" data-testid="flow-skeleton">
          <Skeleton {...args} />
        </Typography>
        <Typography variant="heading3" as="div" data-testid="flow-real">
          Miso aubergine
        </Typography>
      </div>
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          fontSize: 'var(--font-size-xs)',
          lineHeight: 'var(--line-height-normal)',
        }}
      >
        <span data-testid="flex-skeleton" style={{ display: 'flex' }}>
          <Skeleton shape="text" width="3.5rem" radius="var(--radius-full)" />
        </span>
        <span data-testid="flex-real">vegan</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const q = (id: string) =>
      canvasElement.querySelector(`[data-testid="${id}"]`)
    await expect(heightOf(q('flow-skeleton'))).toBe(heightOf(q('flow-real')))
    await expect(heightOf(q('flex-skeleton'))).toBe(heightOf(q('flex-real')))
  },
}

const leaderboard = [
  { rank: 1, name: 'Ada', distance: '412 m' },
  { rank: 2, name: 'Grace Hopper', distance: '398 m' },
  { rank: 3, name: 'Linus', distance: '371 m' },
]

const rowStyle = {
  display: 'grid',
  gridTemplateColumns: '2rem 2rem 1fr 5rem',
  alignItems: 'center',
  gap: 'var(--space-3)',
  minHeight: '2.5rem',
}

/** A list row: chunky square, circle and button, with line-height text. */
export const LeaderboardRow: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <p role="status">Loading the leaderboard…</p>
      {leaderboard.map(({ rank }) => (
        <div key={rank} style={rowStyle}>
          <Skeleton height="2rem" />
          <Skeleton shape="circle" width="2rem" />
          <Skeleton shape="text" width="60%" />
          <Skeleton height="2rem" radius="var(--radius-md)" />
        </div>
      ))}
    </div>
  ),
}

/** A card: one 16:9 block for the image, then title, tags and meta lines,
    each inside the same typography as the real card so heights match. */
export const RecipeCard: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 18rem))',
        gap: 'var(--space-4)',
      }}
    >
      <p role="status" style={{ gridColumn: '1 / -1' }}>
        Loading recipes…
      </p>
      {[1, 2].map((key) => (
        <Card key={key} padding="0" style={{ overflow: 'hidden' }}>
          <Skeleton aspectRatio="16/9" radius="0" />
          <div
            style={{
              display: 'grid',
              gap: 'var(--space-2)',
              padding: 'var(--space-4) var(--space-6) var(--space-6)',
            }}
          >
            <Typography variant="heading3" as="div">
              <Skeleton shape="text" width="70%" />
            </Typography>
            <div
              style={{
                display: 'flex',
                gap: 'var(--space-2)',
                fontSize: 'var(--font-size-xs)',
                lineHeight: 'var(--line-height-normal)',
              }}
            >
              <Skeleton
                shape="text"
                width="3.5rem"
                radius="var(--radius-full)"
              />
              <Skeleton
                shape="text"
                width="3.5rem"
                radius="var(--radius-full)"
              />
            </div>
            <Typography variant="caption" as="div">
              <Skeleton shape="text" width="85%" />
            </Typography>
          </div>
        </Card>
      ))}
    </div>
  ),
}

/** Under prefers-reduced-motion the sweep is still and the fill appears
    after the same delay without fading. The test-runner emulates the media
    query for this story (see .storybook/test-runner.ts); to see it by eye,
    use DevTools → Rendering → "Emulate CSS prefers-reduced-motion". */
export const ReducedMotion: Story = {
  args: { shape: 'rect', height: '2rem' },
  parameters: { reducedMotion: true },
  render: (args) => (
    <div data-testid="container" style={{ width: '300px' }}>
      <Skeleton {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('[data-testid="container"] > *')
    if (!block) throw new Error('block not found')
    const style = getComputedStyle(block)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) return
    await expect(style.transitionDuration).toBe('0s')
    await expect(style.transitionDelay).toBe('0.2s')
  },
}
