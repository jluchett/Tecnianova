import { Link } from 'react-router-dom';
import Container from '../../ui/Container/Container.jsx';
import Logo from '../Logo/Logo.jsx';
import { siteConfig } from '../../../config/site.js';
import './Footer.css';

const SERVICE_LINKS = [
  { label: 'Consultoría Tecnológica', to: '/services' },
  { label: 'Diagnóstico e IA', to: '/services' },
  { label: 'Automatización', to: '/services' },
  { label: 'Desarrollo de Soluciones', to: '/services' },
];

const COMPANY_LINKS = [
  { label: 'Sobre Tecnianova', to: '/about' },
  { label: 'Metodología', to: '/', section: 'metodologia' },
  { label: 'Servicios', to: '/services' },
  { label: 'Contacto', to: '/contact' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <Container>
        <div className="footer__grid">
          <div className="footer__brand">
            <Logo light />
            <p className="footer__tagline">Tecnología con propósito. Innovación con resultados.</p>
            <p className="footer__description">
              Ayudamos a profesionales y empresas a identificar oportunidades, optimizar procesos e
              implementar soluciones tecnológicas que generan valor real.
            </p>
          </div>

          <div className="footer__column">
            <h3 className="footer__heading">Servicios</h3>
            <ul className="footer__list" role="list">
              {SERVICE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__column">
            <h3 className="footer__heading">Empresa</h3>
            <ul className="footer__list" role="list">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  {link.section ? (
                    <a href={`/#${link.section}`} className="footer__link">
                      {link.label}
                    </a>
                  ) : (
                    <Link to={link.to} className="footer__link">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__column">
            <h3 className="footer__heading">Contacto</h3>
            <ul className="footer__list" role="list">
              <li>
                <a href={`mailto:${siteConfig.email}`} className="footer__link">
                  {siteConfig.email}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.whatsappLink}
                  className="footer__link"
                  target="_blank"
                  rel="noreferrer"
                >
                  {siteConfig.whatsapp}
                </a>
              </li>
              <li>
                <Link to="/contact" className="footer__link">
                  Agenda una consulta
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {year} TECNIANOVA. Todos los derechos reservados.</p>
          <nav className="footer__legal" aria-label="Legal">
            <Link to="/privacy" className="footer__link">
              Política de Privacidad
            </Link>
            <Link to="/terms" className="footer__link">
              Términos de Servicio
            </Link>
          </nav>
          <p className="footer__motto">Tecnología con propósito. Innovación con resultados.</p>
        </div>
      </Container>
    </footer>
  );
}
