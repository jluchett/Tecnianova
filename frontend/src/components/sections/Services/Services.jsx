import Section from '../../ui/Section/Section.jsx';
import Button from '../../ui/Button/Button.jsx';
import ServiceCard from '../ServiceCard/ServiceCard.jsx';
import { services } from '../../../data/services.js';
import './Services.css';

export default function Services() {
  return (
    <Section
      id="servicios"
      eyebrow="Qué hacemos"
      title="Soluciones tecnológicas con propósito"
      description="No vendemos tecnología por tendencia. Identificamos problemas reales y aplicamos la tecnología adecuada para resolverlos."
    >
      <div className="services__grid">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>

      <div className="services__footer">
        <Button to="/services" variant="secondary" size="lg">
          Ver todos los servicios
        </Button>
      </div>
    </Section>
  );
}
