import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

import Container from '../../ui/Container/Container.jsx';
import Button from '../../ui/Button/Button.jsx';
import Logo from '../Logo/Logo.jsx';
import { trackCta } from '../../../services/api/analytics.js';
import './Navbar.css';

const NAV_ITEMS = [
  { label: 'Inicio', to: '/', end: true },
  { label: 'Servicios', to: '/services' },
  { label: 'Metodología', section: 'metodologia' },
  { label: 'Sobre Tecnianova', to: '/about' },
  { label: 'Contacto', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const goToSection = (event, sectionId) => {
    event.preventDefault();
    setOpen(false);

    const scrollTo = () =>
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (location.pathname === '/') {
      scrollTo();
    } else {
      navigate('/', { state: { scrollTo: sectionId } });
    }
  };

  return (
    <header className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
      <Container className="navbar__inner">
        <Logo />

        <nav className="navbar__nav" aria-label="Navegación principal">
          <ul className="navbar__list" role="list">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `navbar__link${isActive ? ' navbar__link--active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <a
                    href={`/#${item.section}`}
                    className="navbar__link"
                    onClick={(e) => goToSection(e, item.section)}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <Button
            to="/booking"
            size="md"
            className="navbar__cta"
            onClick={() => trackCta('navbar_booking', location.pathname)}
          >
            Agendar
          </Button>
          <button
            type="button"
            className="navbar__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {open ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </Container>

      {open && (
        <div className="navbar__mobile" id="mobile-menu">
          <nav aria-label="Navegación móvil">
            <ul className="navbar__mobile-list" role="list">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ) : (
                    <a
                      href={`/#${item.section}`}
                      className="navbar__mobile-link"
                      onClick={(e) => goToSection(e, item.section)}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
              <li>
                <Button
                  to="/booking"
                  size="md"
                  className="navbar__mobile-cta"
                  onClick={() => trackCta('navbar_mobile_booking', location.pathname)}
                >
                  Agendar sesión
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
