import { Link } from 'react-router-dom'
import { palette } from '../theme'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import './About.css'

function CardIcon({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div className="sd-card-icon" style={{ background: `${color}22`, color }}>
      {children}
    </div>
  )
}

function HeroArt() {
  return (
    <div className="sd-hero-art" aria-hidden="true">
      <div className="sd-blob" />
      <svg viewBox="0 0 480 480" fill="none">
        <g stroke={palette.ink} strokeOpacity="0.18" strokeWidth="2">
          <path d="M240 236 L120 150" />
          <path d="M240 236 L372 148" />
          <path d="M240 236 L150 344" />
          <path d="M240 236 L356 344" />
          <path d="M120 150 L60 96" />
          <path d="M372 148 L430 104" />
          <path d="M150 344 L108 404" />
          <path d="M356 344 L404 408" />
        </g>

        <circle cx="60" cy="96" r="10" fill={palette.goldDeep} />
        <circle cx="430" cy="104" r="10" fill={palette.teal} />
        <circle cx="108" cy="404" r="10" fill={palette.terracotta} />
        <circle cx="404" cy="408" r="10" fill={palette.berry} />

        <rect x="74" y="118" width="98" height="46" rx="14" fill={palette.sage} />
        <rect x="312" y="120" width="104" height="46" rx="14" fill={palette.gold} />
        <rect x="104" y="324" width="100" height="46" rx="14" fill={palette.peach} />
        <rect x="332" y="326" width="100" height="46" rx="14" fill="#cfe3e6" />

        <rect
          x="156"
          y="190"
          width="168"
          height="92"
          rx="26"
          fill={palette.ink}
          transform="rotate(-3 240 236)"
        />
        <text
          x="240"
          y="232"
          textAnchor="middle"
          fontFamily="Fraunces, Georgia, serif"
          fontSize="26"
          fontWeight="700"
          fill={palette.creamSoft}
          transform="rotate(-3 240 236)"
        >
          Idea
        </text>
        <text
          x="240"
          y="258"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontSize="11"
          letterSpacing="3"
          fill={palette.gold}
          transform="rotate(-3 240 236)"
        >
          CENTRAL
        </text>
      </svg>
    </div>
  )
}

export default function About() {
  const hasSession = Boolean(localStorage.getItem('token'))
  const enterTarget = hasSession ? '/dashboard' : '/login'

  return (
    <div className="sd-about sd-scrollbar">
      <SiteHeader
        showNav={false}
        right={
          <>
            <nav className="sd-header-nav">
              <a href="#como-funciona">Cómo funciona</a>
              <a href="#historia">Nuestra historia</a>
              <a href="#valores">Valores</a>
            </nav>
            <Link to={enterTarget} className="sd-btn sd-btn-primary">
              {hasSession ? 'Ir al panel' : 'Iniciar sesión'}
            </Link>
          </>
        }
      />

      <main className="sd-about-main">
        <div className="sd-about-inner">
          <section className="sd-hero">
            <div>
              <span className="sd-eyebrow">
                <span className="sd-eyebrow-dot" />
                Sobre nosotros
              </span>

              <h1>
                Damos forma a las ideas, <em>juntos</em>.
              </h1>

              <p className="sd-lead">
                Slide Draft es un espacio para pensar en voz alta. Un lienzo cálido donde tus ideas
                se conectan, crecen y se comparten en tiempo real, sin ruido ni curva de
                aprendizaje.
              </p>

              <div className="sd-hero-actions">
                <Link to={enterTarget} className="sd-btn sd-btn-green">
                  {hasSession ? 'Abrir mis mapas' : 'Empezar gratis'}
                </Link>
                <a href="#como-funciona" className="sd-btn sd-btn-ghost">
                  Ver cómo funciona
                </a>
              </div>
            </div>

            <HeroArt />
          </section>

          <div className="sd-stat-bar">
            <div className="sd-stat">
              <strong>En vivo</strong>
              <span>Sincronización instantánea</span>
            </div>
            <div className="sd-stat">
              <strong>∞</strong>
              <span>Ramas e ideas sin límite</span>
            </div>
            <div className="sd-stat">
              <strong>0</strong>
              <span>Fricción al colaborar</span>
            </div>
          </div>

          <section className="sd-manifesto">
            <span className="sd-manifesto-mark">“</span>
            <p>
              Creemos que pensar juntos debería sentirse tan natural como dibujar en una servilleta.
            </p>
            <span className="sd-manifesto-label">La filosofía de Slide Draft</span>
          </section>

          <section id="historia" className="sd-section">
            <div className="sd-section-head">
              <span className="sd-kicker">Nuestra historia</span>
              <h2>Nació en un salón de clases, creció con cada idea.</h2>
              <p>
                No queríamos otra herramienta pesada de diagramación. Queríamos algo tan simple como
                una servilleta y tan poderoso como un pizarrón compartido.
              </p>
            </div>

            <div className="sd-story">
              <div className="sd-story-copy">
                <p>
                  Slide Draft empezó como un proyecto de la materia Sistemas de Información III, con
                  una pregunta sencilla: ¿por qué organizar ideas tiene que sentirse como llenar un
                  formulario? Decidimos construir un lienzo que se siente más como una libreta y
                  menos como un software.
                </p>
                <p>
                  Hoy es una aplicación de mapas mentales colaborativos donde cada rama tiene color,
                  textura e intención. Puedes arrastrar, conectar, anotar y reorganizar todo con un
                  clic, mientras las personas de tu equipo ven los cambios al instante.
                </p>
                <p>
                  Seguimos creyendo en lo mismo: las mejores ideas no se fuerzan, se acomodan hasta
                  que hacen clic.
                </p>
              </div>

              <ol className="sd-timeline">
                <li>
                  <span className="sd-timeline-dot" style={{ background: palette.sage }} />
                  <strong>Origen en el aula</strong>
                  <p>
                    Nació como proyecto de Sistemas de Información III, con una pregunta simple:
                    ¿por qué organizar ideas tiene que sentirse como llenar un formulario?
                  </p>
                </li>
                <li>
                  <span className="sd-timeline-dot" style={{ background: palette.teal }} />
                  <strong>Crecimiento colaborativo</strong>
                  <p>
                    Sumamos mapas compartidos en tiempo real, ramas con color y edición directa
                    sobre el lienzo.
                  </p>
                </li>
                <li>
                  <span className="sd-timeline-dot" style={{ background: palette.goldDeep }} />
                  <strong>Hoy</strong>
                  <p>
                    Seguimos afinando la experiencia para que pensar en equipo se sienta tan natural
                    como dibujar en una servilleta.
                  </p>
                </li>
              </ol>
            </div>
          </section>

          <section id="como-funciona" className="sd-section">
            <div className="sd-section-head">
              <span className="sd-kicker">Cómo funciona</span>
              <h2>Tres pasos, bien hechos.</h2>
              <p>Sin menús infinitos ni tutoriales de una hora. Solo un lienzo y tu equipo.</p>
            </div>

            <div className="sd-steps">
              <article className="sd-step">
                <span className="sd-step-num">01</span>
                <CardIcon color={palette.green}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
                  </svg>
                </CardIcon>
                <h3>Ideación central</h3>
                <p>
                  Coloca la idea principal y deja que las ramas crezcan con cuatro estilos de nodo y
                  organización radial automática.
                </p>
              </article>

              <article className="sd-step">
                <span className="sd-step-num">02</span>
                <CardIcon color={palette.blue}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </CardIcon>
                <h3>Colaboración en vivo</h3>
                <p>
                  Comparte un enlace y construyan juntos. Cada cambio aparece al instante gracias a
                  la sincronización libre de conflictos.
                </p>
              </article>

              <article className="sd-step">
                <span className="sd-step-num">03</span>
                <CardIcon color={palette.terracotta}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="M7 10l5 5 5-5" />
                    <path d="M12 15V3" />
                  </svg>
                </CardIcon>
                <h3>Tus ideas, portables</h3>
                <p>
                  Todo se guarda automáticamente y puedes exportar tu mapa en JSON cuando quieras.
                  Tu trabajo siempre es tuyo.
                </p>
              </article>
            </div>
          </section>

          <section id="valores" className="sd-section">
            <div className="sd-section-head">
              <span className="sd-kicker">Valores</span>
              <h2>Lo que nos mueve.</h2>
            </div>

            <div className="sd-values">
              <article className="sd-card">
                <CardIcon color={palette.goldDeep}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18h6M10 22h4" />
                    <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2Z" />
                  </svg>
                </CardIcon>
                <h3>Claridad</h3>
                <p>Menos botones, más espacio para pensar. Cada detalle existe para que tu idea se entienda sola.</p>
              </article>

              <article className="sd-card">
                <CardIcon color={palette.berry}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 14c1.5-1.5 3-3.3 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5C2 10.7 3.5 12.5 5 14l7 7Z" />
                  </svg>
                </CardIcon>
                <h3>Colaboración</h3>
                <p>Las ideas mejoran cuando se comparten. Construimos para equipos, aulas y conversaciones honestas.</p>
              </article>

              <article className="sd-card">
                <CardIcon color={palette.teal}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </CardIcon>
                <h3>Confianza</h3>
                <p>Tu contenido es tuyo. Guardado automático, sin trucos y con la libertad de exportarlo cuando quieras.</p>
              </article>
            </div>
          </section>

          <section className="sd-info-bar">
            <div>
              <span className="sd-kicker">Hecho con</span>
              <p>
                Herramientas abiertas y colaborativas que hacen posible la edición en tiempo real,
                el guardado automático y los mapas que nunca pierden el hilo.
              </p>
            </div>
            <div className="sd-info-chips">
              <span className="sd-chip">React</span>
              <span className="sd-chip">AdonisJS</span>
              <span className="sd-chip">Yjs</span>
              <span className="sd-chip">PostgreSQL</span>
              <span className="sd-chip">Redis</span>
            </div>
          </section>

          <section className="sd-cta">
            <h2>Tu próxima gran idea empieza con un lienzo en blanco.</h2>
            <p>Únete y descubre lo fácil que es ordenar el caos de una lluvia de ideas.</p>
            <div className="sd-cta-actions">
              <Link to={enterTarget} className="sd-btn sd-btn-primary">
                {hasSession ? 'Volver a mis mapas' : 'Crear mi primer mapa'}
              </Link>
              <a href="#historia" className="sd-btn sd-btn-ghost">
                Conocer la historia
              </a>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
