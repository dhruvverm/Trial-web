import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import logoMark from '../assets/logo-mark.webp'

/**
 * Wordmark. The mark is the brand emblem — globe, passport and visa —
 * set as a rounded tile so it holds up on both light and dark sections.
 */
export default function Logo({ tone = 'dark', compact = false }) {
  return (
    <Link to="/" className={`logo logo--${tone}`} aria-label={`${brand.name} — home`}>
      <img
        className="logo__mark"
        src={logoMark}
        alt=""
        aria-hidden="true"
        width="40"
        height="40"
        decoding="async"
      />
      <span className="logo__text">
        <span className="logo__name">{brand.shortName}</span>
        {!compact && <span className="logo__sub">{brand.logoSub}</span>}
      </span>
    </Link>
  )
}
