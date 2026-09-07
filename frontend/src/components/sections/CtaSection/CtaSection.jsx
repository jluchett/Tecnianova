import Container from '../../ui/Container/Container.jsx';
import Button from '../../ui/Button/Button.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import './CtaSection.css';

export default function CtaSection() {
  return (
    <section className="cta">
      <Container className="cta__inner">
        <h2 className="cta__title">¿Listo para aprovechar la tecnología con propósito?</h2>
        <p className="cta__text">
          Conversemos sobre tus procesos y descubramos juntos dónde la tecnología puede generar
          mejoras reales.
        </p>
        <div className="cta__actions">
          <Button to="/contact" variant="light" size="lg">
            Agenda una consulta
            <Icon name="arrow-right" size={18} />
          </Button>
          <Button to="/services" variant="secondary" size="lg" className="cta__secondary">
            Explorar servicios
          </Button>
        </div>
      </Container>
    </section>
  );
}
