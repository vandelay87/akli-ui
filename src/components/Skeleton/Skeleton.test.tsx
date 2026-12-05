import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { expectNoA11yViolations } from '../../../tests/setup'
import Skeleton from './Skeleton'

describe('Skeleton', () => {
  it.each(['rect', 'circle', 'text'] as const)(
    'renders a %s block that is hidden from assistive tech and announces nothing',
    (shape) => {
      const { container } = render(<Skeleton shape={shape} />)
      const block = container.firstElementChild as HTMLElement

      expect(block).toHaveAttribute('aria-hidden', 'true')
      expect(block).not.toHaveAttribute('role')
      expect(block).not.toHaveAttribute('aria-live')
      expect(block).toHaveTextContent('')
    }
  )

  // px only: jsdom rewrites rem to px and drops aspect-ratio and var()
  // values entirely. aspectRatio is covered by the stories' play functions,
  // in a real browser.
  it('sizes the block from the CSS values the caller passes', () => {
    const { container } = render(
      <Skeleton width="200px" height="40px" radius="8px" />
    )

    expect(container.firstElementChild).toHaveStyle({
      width: '200px',
      height: '40px',
      borderRadius: '8px',
    })
  })

  it('ignores height on a text block, which always takes one line', () => {
    const { container } = render(<Skeleton shape="text" height="40px" />)

    expect(container.firstElementChild).not.toHaveStyle({ height: '40px' })
  })

  it.each(['rect', 'circle', 'text'] as const)(
    'renders a %s block with no detectable axe violations',
    async (shape) => {
      const { container } = render(
        <main>
          <p role="status">Loading the leaderboard…</p>
          <Skeleton shape={shape} />
        </main>
      )

      await expectNoA11yViolations(container)
    }
  )
})
