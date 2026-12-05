import type { CSSProperties, FC } from 'react'
import interactions from '../../styles/interactions.module.css'
import { cx } from '../../utils/cx'
import styles from './Skeleton.module.css'

export interface SkeletonProps {
  /**
   * `rect` fills its container's width; give it a `height` or an
   * `aspectRatio`. `circle` needs one dimension. `text` is one line of
   * the surrounding font tall, so it matches the text it stands in for.
   * @default 'rect'
   */
  shape?: 'rect' | 'circle' | 'text'
  /** CSS length. Defaults to the container's width (except `circle`). */
  width?: string
  /** CSS length. Ignored by `text`, which takes one line's height. */
  height?: string
  /** CSS aspect ratio, as on `Image` (e.g. `"16/9"`). */
  aspectRatio?: string
  /** CSS border-radius, overriding the shape's default. */
  radius?: string
  className?: string
}

/**
 * Stands in for content still on its way, holding its space so nothing
 * moves when it arrives. Always hidden from assistive tech and silent:
 * the loading region keeps its own on-screen status line.
 */
const Skeleton: FC<SkeletonProps> = ({
  shape = 'rect',
  width,
  height,
  aspectRatio,
  radius,
  className,
}) => (
  <span
    aria-hidden="true"
    className={cx(
      styles.skeleton,
      styles[shape],
      interactions.shimmer,
      className
    )}
    style={
      {
        width,
        height: shape === 'text' ? undefined : height,
        aspectRatio,
        // A variable, not borderRadius: `text` derives its band's rounding
        // from it (see Skeleton.module.css).
        '--skeleton-radius': radius,
      } as CSSProperties
    }
  />
)

export default Skeleton
