import type { Meta, StoryObj } from '@storybook/react-vite'
import { useCallback, useState } from 'react'
import { expect } from 'storybook/test'

import Image from './Image'
import placeholder from './placeholder.png'

const meta = {
  title: 'Components/Image',
  component: Image,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    onLoad: { action: 'load' },
    onError: { action: 'error' },
  },
} satisfies Meta<typeof Image>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    src: placeholder,
    alt: 'Overhead shot of a sheet-pan dinner with roasted vegetables',
    aspectRatio: '16 / 10',
    maxWidth: '32rem',
  },
}

export const Priority: Story = {
  args: {
    ...Default.args,
    src: placeholder,
    alt: 'Hero photo of a plated braised short rib',
    priority: true,
  },
}

export const WithCaption: Story = {
  args: {
    ...Default.args,
    src: placeholder,
    alt: 'Charred broccolini with chili crunch on a ceramic plate',
    caption: 'Charred broccolini with chili crunch, plated for four.',
  },
}

export const BlurPlaceholder: Story = {
  args: {
    ...Default.args,
    src: placeholder,
    alt: 'Miso brown butter cookies cooling on a wire rack',
    placeholder: 'blur',
  },
}

export const BrokenImage: Story = {
  args: {
    ...Default.args,
    // Same-origin path that genuinely doesn't exist — fails fast and
    // locally (no DNS round trip against a domain required to not
    // resolve), while still exercising Image's real error-state UI.
    src: '/this-file-does-not-exist.jpg',
    alt: 'An image that fails to load',
  },
}

/**
 * Holds the image in its loading phase so the placeholder stays on screen:
 * a capture-phase listener on a wrapper swallows the `load` event before it
 * reaches the `<img>`, and a per-mount cache-busting query keeps the
 * image's already-`complete` check from skipping straight to loaded.
 */
const HeldLoading = (args: Story['args']) => {
  const [src] = useState(() => `${placeholder}?held=${Date.now()}`)
  const holdLoad = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const swallow = (event: Event) => event.stopPropagation()
    node.addEventListener('load', swallow, true)
    return () => node.removeEventListener('load', swallow, true)
  }, [])

  return (
    <div ref={holdLoad} data-testid="held-image">
      <Image {...args} alt={args?.alt ?? ''} src={src} />
    </div>
  )
}

export const Loading: Story = {
  args: {
    ...Default.args,
    alt: 'A sheet-pan dinner that is still loading',
  },
  render: (args) => <HeldLoading {...args} />,
  play: async ({ canvasElement }) => {
    // figure > frame (Image's `.container`) > placeholder overlay > Skeleton
    const frame = canvasElement.querySelector<HTMLElement>(
      '[data-testid="held-image"] figure > div'
    )!
    const skeleton = frame.querySelector<HTMLElement>('[aria-hidden] > span')
    await expect(skeleton).toBeInTheDocument()
    await expect(frame.querySelector('svg')).not.toBeInTheDocument()

    // Fills the frame inside its border, square-cornered: the container's
    // own rounded border does the clipping.
    const box = skeleton!.getBoundingClientRect()
    await expect(box.width).toBe(frame.clientWidth)
    await expect(box.height).toBe(frame.clientHeight)
    await expect(getComputedStyle(skeleton!).borderTopLeftRadius).toBe('0px')
  },
}
