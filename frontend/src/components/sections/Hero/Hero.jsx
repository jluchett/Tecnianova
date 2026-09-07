import Container from '../../ui/Container/Container.jsx';
import Button from '../../ui/Button/Button.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import './Hero.css';

const HIGHLIGHTS = [
  'Análisis primero',
  'Implementación después',
  'Medición siempre',
];

export default function Hero() {
  return (
    <section className="hero">
      <Container className="hero__inner">
        <span className="hero__eyebrow">Consultoría Tecnológica · IA · Automatización</span>
        <h1 className="hero__title">
          Tecnología e Inteligencia Artificial aplicadas a{' '}
          <span className="hero__title-accent">resultados reales</span>.
        </h1>
        <p className="hero__lead">
          Ayudamos a profesionales y empresas a identificar oportunidades, optimizar procesos e
          implementar soluciones tecnológicas que generan valor.
        </p>

        <div className="hero__actions">
          <Button to="/services" variant="light" size="lg">
            Conoce nuestras soluciones
            <Icon name="arrow-right" size={18} />
          </Button>
          <Button to="/contact" variant="secondary" size="lg" className="hero__secondary">
            Agenda una consulta
          </Button>
        </div>

        <ul className="hero__highlights" role="list">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="hero__highlight">
              <Icon name="check" size={16} />
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
