import Button from '@components/Button'
import ThemeToggle from '@components/ThemeToggle'
import { useMeasuredHeightVar } from '@hooks/useMeasuredHeightVar'
import type { FC } from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import interactions from '../../styles/interactions.module.css'
import { cx } from '../../utils/cx'
import styles from './Header.module.css'

export interface HeaderLink {
  label: string
  to: string
}

export type HeaderVariant = 'public' | 'admin' | 'logged-out'

export interface HeaderProps {
  /** @default 'public' */
  variant?: HeaderVariant
  /** Wordmark text. @default 'Akli Aissat' */
  brand?: string
  brandTo?: string
  /** Nav links; the current page is derived from the URL, not a per-link flag. */
  links?: HeaderLink[]
  /** Admin: signed-in email shown at right. */
  email?: string
  /** Admin: renders the "Log out" button when set. */
  onLogout?: () => void
  className?: string
}

const isLinkActive = (pathname: string, to: string) =>
  to === '/'
    ? pathname === '/'
    : pathname === to || pathname.startsWith(`${to}/`)

const noLinks: HeaderLink[] = []

/**
 * The site's sticky top bar: wordmark, nav links and theme toggle, plus the
 * signed-in email and "Log out" in the admin variant.
 *
 * Header keeps `--header-height` on `<html>` set to its own rendered height,
 * rounded to whole pixels, and updates it whenever that height changes,
 * including when the header wraps onto two rows on narrow viewports. Until
 * Header mounts, the variable falls back to the `--header-height` token. Use
 * it to keep content clear of the sticky header, e.g.
 * `scroll-margin-block-start: var(--header-height)` on landmarks or focus
 * targets, so a focused element is never hidden underneath it (WCAG 2.4.11).
 */
const Header: FC<HeaderProps> = ({
  variant = 'public',
  brand = 'Akli Aissat',
  brandTo = '/',
  links = noLinks,
  email,
  onLogout,
  className: extraClassName,
}) => {
  const { pathname } = useLocation()
  const headerRef = useMeasuredHeightVar('--header-height')

  const className = cx(
    styles.header,
    styles.sticky,
    variant === 'admin' && styles.admin,
    extraClassName
  )

  const navLabel = variant === 'admin' ? 'Admin navigation' : 'Main navigation'

  const nav = links.length > 0 && (
    <nav aria-label={navLabel} className={styles.nav}>
      {links.map((link) => (
        <RouterLink
          key={link.to}
          to={link.to}
          className={cx(styles.navLink, interactions.focusRing)}
          aria-current={isLinkActive(pathname, link.to) ? 'page' : undefined}
        >
          {link.label}
        </RouterLink>
      ))}
    </nav>
  )

  return (
    <header ref={headerRef} className={className}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <RouterLink
            to={brandTo}
            className={cx(styles.brand, interactions.focusRing)}
          >
            {brand}
          </RouterLink>

          {variant === 'admin' && nav}
        </div>

        <div className={styles.actions}>
          {variant === 'public' && nav}

          {variant === 'logged-out' && (
            <span className={styles.loggedOutLabel}>Admin</span>
          )}

          {variant === 'admin' && (
            <>
              {email && <span className={styles.email}>{email}</span>}
              {onLogout && (
                <Button onClick={onLogout} variant="outline" size="sm">
                  Log out
                </Button>
              )}
            </>
          )}

          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default Header
