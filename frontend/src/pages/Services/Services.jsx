import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Badge from '../../components/ui/Badge/Badge.jsx';
import Button from '../../components/ui/Button/Button.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import CtaSection from '../../components/sections/CtaSection/CtaSection.jsx';
import { services, technologyPartner } from '../../data/services.js';
import Seo from '../../components/Seo/Seo.jsx';
import './Services.css';

export default function Services() {
  return (
    <>
      <Seo
        title="Servicios"
        description="Servicios de Tecnianova: consultoría tecnológica, diagnóstico de oportunidades e IA, automatización de procesos, desarrollo de soluciones y mentoría tecnológica."
        path="/services"
      />
      <PageHeader
        eyebrow="Servicios"
        title="Soluciones tecnológicas con propósito"
        description="Identificamos problemas reales y aplicamos la tecnología adecuada para resolverlos de manera eficiente, responsable y sostenible."
      />

      <Section tone="default" align="left">
        <div className="services-page__list">
          {services.map((service) => (
            <article key={service.id} className="service-detail">
              <div className="service-detail__main">
                <div className="service-detail__icon">
                  <Icon name={service.icon} size={26} />
                </div>
                <div>
                  <div className="service-detail__heading">
                    <h2 className="service-detail__title">{service.title}</h2>
                    <Badge tone="neutral">{service.badge}</Badge>
                  </div>
                  <p className="service-detail__description">{service.description}</p>
                  <p className="service-detail__audience">
                    <strong>Para quién:</strong> {service.audience}
                  </p>
                </div>
              </div>

              <div className="service-detail__side">
                <h3 className="service-detail__subtitle">Qué incluye</h3>
                <ul className="service-detail__list" role="list">
                  {service.includes.map((item) => (
                    <li key={item}>
                      <Icon name="check" size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="service-detail__deliverable">
                  <strong>Entregable:</strong> {service.deliverable}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section
        tone="light"
        eyebrow="Servicio recurrente"
        title={technologyPartner.title}
        description={technologyPartner.description}
      >
        <div className="partner">
          <ul className="partner__list" role="list">
            {technologyPartner.includes.map((item) => (
              <li key={item}>
                <Icon name="check-circle" size={20} />
                {item}
              </li>
            ))}
          </ul>
          <Button to="/contact" variant="primary" size="lg">
            Solicita información
          </Button>
        </div>
      </Section>

      <CtaSection />
    </>
  );
}
