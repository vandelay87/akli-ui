import { useCallback, type RefCallback } from 'react'

// Writes an element's live-measured border-box height to a CSS custom
// property on the document root via ResizeObserver, so consumers (e.g.
// `scroll-margin-block-start` on a landmark that sits below a sticky
// element) can track the element's real rendered size instead of a
// hand-tuned token approximation.
//
// Returns a callback ref, not an effect over a RefObject: each node it's
// attached to gets its own observer, disconnected by React 19's ref cleanup
// when the node is replaced or unmounts. So an element that mounts after the
// component, or is swapped for another (a `key` change, a wrapper, a branch),
// is still followed — an effect reading `ref.current` once would miss both.
//
//   const headerRef = useMeasuredHeightVar('--header-height')
//   <header ref={headerRef}>…</header>
export const useMeasuredHeightVar = (
  propertyName: string
): RefCallback<HTMLElement> =>
  useCallback(
    (element: HTMLElement | null) => {
      if (!element) return

      // Rounded height cache, per attach, so sub-pixel jitter mid-resize
      // doesn't trigger redundant writes — every setProperty ripples a
      // style/layout recalc out to the property's consumers, not just the
      // observed element.
      let lastHeight: number | null = null

      const observer = new ResizeObserver(([entry]) => {
        // entry.borderBoxSize, not getBoundingClientRect() — it already
        // includes padding and border (so the element's border-block-end)
        // without forcing a synchronous layout read on every firing;
        // getBoundingClientRect() covers older engines without it. Also
        // re-fires on wrap (one row -> two on narrow viewports), so
        // consumers need no wrap-aware media queries.
        const height =
          entry.borderBoxSize?.[0]?.blockSize ??
          entry.target.getBoundingClientRect().height
        const roundedHeight = Math.round(height)

        if (roundedHeight === lastHeight) return

        lastHeight = roundedHeight
        document.documentElement.style.setProperty(
          propertyName,
          `${roundedHeight}px`
        )
      })
      observer.observe(element)

      return () => observer.disconnect()
    },
    [propertyName]
  )
