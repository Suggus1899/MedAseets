import { Link } from 'react-router-dom'

interface SiteHeaderProps {
  left?: React.ReactNode
  right?: React.ReactNode
  showBrand?: boolean
  showNav?: boolean
  maxWidth?: string
}

export function SiteHeader({
  left,
  right,
  showBrand = true,
  showNav = true,
  maxWidth = '100%',
}: SiteHeaderProps) {
  const hasSession = Boolean(localStorage.getItem('token'))

  return (
    <header className="sd-header">
      <svg
        className="sd-header-bg"
        viewBox="0 0 1920 146"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <rect width="1920" height="146" fill="#9ecd92" />
        <polygon points="460,0 960,0 1060,73 960,146 460,146 560,73" fill="#7dacb4" />
        <polygon points="960,0 1420,0 1520,73 1420,146 960,146 1060,73" fill="#c86869" />
        <polygon points="1420,0 1920,0 1920,146 1420,146 1520,73" fill="#fbdfa0" />
        <rect x="0" y="0" width="1920" height="6" fill="#241f1c" />
        <rect x="0" y="140" width="1920" height="6" fill="#241f1c" />
        <polyline points="460,0 560,73 460,146" fill="none" stroke="#241f1c" strokeWidth="10" />
        <polyline points="960,0 1060,73 960,146" fill="none" stroke="#241f1c" strokeWidth="10" />
        <polyline points="1420,0 1520,73 1420,146" fill="none" stroke="#241f1c" strokeWidth="10" />
      </svg>

      <div className="sd-header-inner" style={{ maxWidth }}>
        <div className="sd-header-left">
          {showBrand && (
            <Link to="/" className="sd-header-brand">
              <img src="/brand/logo.png" alt="Slide Draft" className="sd-header-logo" />
              <span className="sd-header-wordmark">Slide Draft</span>
            </Link>
          )}
          {left}
        </div>

        <div className="sd-header-right">
          {showNav && (
            <nav className="sd-header-nav">
              <Link to={hasSession ? '/dashboard' : '/login'}>
                {hasSession ? 'Mis mapas' : 'Entrar'}
              </Link>
              <Link to="/sobre-nosotros">Sobre nosotros</Link>
            </nav>
          )}
          {right}
        </div>
      </div>
    </header>
  )
}
