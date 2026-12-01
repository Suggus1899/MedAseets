import { Link } from 'react-router-dom'

export function SiteFooter() {
  return (
    <footer className="sd-footer-bar">
      <div className="sd-footer-inner">
        <Link to="/" className="sd-footer-brand">
          <img src="/brand/logo.png" alt="Slide Draft" />
          <span>Slide Draft</span>
        </Link>

        <span>© {new Date().getFullYear()} Slide Draft. Hecho con ideas, café y muchas ramas.</span>

        <nav className="sd-footer-links">
          <Link to="/">Inicio</Link>
          <Link to="/sobre-nosotros">Sobre nosotros</Link>
        </nav>
      </div>
    </footer>
  )
}
