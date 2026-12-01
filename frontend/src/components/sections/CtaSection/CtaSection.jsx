import Container from '../../ui/Container/Container.jsx';
import Button from '../../ui/Button/Button.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import { trackCta } from '../../../services/api/analytics.js';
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
          <Button
            to="/booking"
            variant="light"
            size="lg"
            onClick={() => trackCta('cta_section_booking')}
          >
            Agenda una consulta
            <Icon name="arrow-right" size={18} />
          </Button>
          <Button
            to="/contact"
            variant="secondary"
            size="lg"
            className="cta__secondary"
            onClick={() => trackCta('cta_section_contact')}
          >
            Escríbenos
          </Button>
        </div>
      </Container>
    </section>
  );
}
