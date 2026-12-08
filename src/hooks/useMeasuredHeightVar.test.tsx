import { act, render } from '@testing-library/react'
import type { FC } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MockResizeObserver } from '../../tests/setup'
import { useMeasuredHeightVar } from './useMeasuredHeightVar'

// Drives the shared MockResizeObserver (tests/setup.ts) directly via its
// tracked `instances` and `fire(entry)`. Its auto-fire from `observe()` is
// switched off here: it reports jsdom's 0 height, which would hide a height
// cache leaking across attaches (every new observer would write `0px` first,
// so a same-height `fire` would always look like a change). Every firing in
// this file is an explicit `fire`.

const makeEntry = (
  blockSize: number,
  element: Element
): Partial<ResizeObserverEntry> => ({
  target: element,
  borderBoxSize: [{ blockSize, inlineSize: 0 } as ResizeObserverSize],
})

beforeEach(() => {
  MockResizeObserver.instances = []
  MockResizeObserver.autoFire = false
})

afterEach(() => {
  MockResizeObserver.autoFire = true
  document.documentElement.style.removeProperty('--test-height')
  document.documentElement.style.removeProperty('--other-height')
  vi.restoreAllMocks()
})

// Renders the hook the way a caller does: the returned ref goes on a real
// element, so React's own ref attach / ref-cleanup semantics are exercised.
const Harness: FC<{
  show?: boolean
  nodeKey?: string
  propertyName?: string
}> = ({ show = true, nodeKey = 'a', propertyName = '--test-height' }) => {
  const ref = useMeasuredHeightVar(propertyName)
  return show ? <div key={nodeKey} ref={ref} data-testid={nodeKey} /> : null
}

describe('useMeasuredHeightVar', () => {
  it('sets the CSS custom property on document.documentElement when the observed element resizes', () => {
    const { getByTestId } = render(<Harness />)
    const element = getByTestId('a')

    const [observer] = MockResizeObserver.instances
    expect(observer.observe).toHaveBeenCalledWith(element)
    act(() => {
      observer.fire(makeEntry(48, element))
    })

    expect(
      document.documentElement.style.getPropertyValue('--test-height')
    ).toBe('48px')
  })

  it('skips the write when a later firing rounds to the same height (caching)', () => {
    const { getByTestId } = render(<Harness />)
    const element = getByTestId('a')
    const [observer] = MockResizeObserver.instances
    const setPropertySpy = vi.spyOn(
      document.documentElement.style,
      'setProperty'
    )

    act(() => {
      observer.fire(makeEntry(48, element))
    })
    expect(setPropertySpy).toHaveBeenCalledTimes(1)

    act(() => {
      observer.fire(makeEntry(48.2, element)) // rounds to the same 48px — no redundant write
    })
    expect(setPropertySpy).toHaveBeenCalledTimes(1)

    act(() => {
      observer.fire(makeEntry(60, element))
    })
    expect(setPropertySpy).toHaveBeenCalledTimes(2)
    expect(
      document.documentElement.style.getPropertyValue('--test-height')
    ).toBe('60px')
  })

  it('does nothing until the element exists, then attaches when it appears after mount', () => {
    const { rerender, getByTestId } = render(<Harness show={false} />)
    expect(MockResizeObserver.instances).toHaveLength(0)

    rerender(<Harness show />)
    const element = getByTestId('a')

    const [observer] = MockResizeObserver.instances
    expect(observer.observe).toHaveBeenCalledWith(element)
    act(() => {
      observer.fire(makeEntry(72, element))
    })
    expect(
      document.documentElement.style.getPropertyValue('--test-height')
    ).toBe('72px')
  })

  it('disconnects from the old node and observes the new one when the element is swapped', () => {
    const { rerender, getByTestId } = render(<Harness nodeKey="a" />)
    const [oldObserver] = MockResizeObserver.instances

    rerender(<Harness nodeKey="b" />)
    const newElement = getByTestId('b')

    expect(oldObserver.disconnect).toHaveBeenCalledTimes(1)
    expect(MockResizeObserver.instances).toHaveLength(2)
    const newObserver = MockResizeObserver.instances[1]
    expect(newObserver.observe).toHaveBeenCalledWith(newElement)
    expect(newObserver.disconnect).not.toHaveBeenCalled()

    act(() => {
      newObserver.fire(makeEntry(96, newElement))
    })
    expect(
      document.documentElement.style.getPropertyValue('--test-height')
    ).toBe('96px')
  })

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(<Harness />)
    const [observer] = MockResizeObserver.instances

    unmount()

    expect(observer.disconnect).toHaveBeenCalledTimes(1)
  })

  it('writes the new property when the property name changes, even if the height has not', () => {
    const { rerender, getByTestId } = render(<Harness />)
    const element = getByTestId('a')
    act(() => {
      MockResizeObserver.instances[0].fire(makeEntry(48, element))
    })

    rerender(<Harness propertyName="--other-height" />)
    expect(MockResizeObserver.instances[0].disconnect).toHaveBeenCalledTimes(1)
    const newObserver = MockResizeObserver.instances[1]
    act(() => {
      newObserver.fire(makeEntry(48, element))
    })

    expect(
      document.documentElement.style.getPropertyValue('--other-height')
    ).toBe('48px')
  })
})
