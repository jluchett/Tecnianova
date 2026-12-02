import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Badge from '../../components/ui/Badge/Badge.jsx';
import Button from '../../components/ui/Button/Button.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import CtaSection from '../../components/sections/CtaSection/CtaSection.jsx';
import { services, technologyPartner } from '../../data/services.js';
import { trackCta } from '../../services/api/analytics.js';
import { formatCop } from '../../services/api/payment.js';
import Seo from '../../components/Seo/Seo.jsx';
import './Services.css';

const DIRECT_BOOKING_SLUGS = new Set(['consultoria', 'mentoria']);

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
          {services.map((service) => {
            const isBookable = DIRECT_BOOKING_SLUGS.has(service.id);
            const bookingHref = isBookable
              ? `/booking?service=${service.id}`
              : '/booking?service=discovery-call';

            return (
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
                    {service.plans && (
                      <div className="service-plans">
                        {service.plans.map((plan) => (
                          <div key={plan.slug} className="service-plan">
                            <div className="service-plan__top">
                              <span className="service-plan__label">{plan.label}</span>
                              <div className="service-plan__prices">
                                {plan.originalPriceCop && (
                                  <span className="service-plan__old">
                                    {formatCop(plan.originalPriceCop)}
                                  </span>
                                )}
                                <strong className="service-plan__price">
                                  {formatCop(plan.priceCop)}
                                </strong>
                              </div>
                            </div>
                            <p className="service-plan__note">{plan.note}</p>
                            <Button
                              to={`/booking?service=${plan.slug}`}
                              variant="primary"
                              size="sm"
                              onClick={() => trackCta(`service_book_${plan.slug}`, '/services')}
                            >
                              <Icon name="credit-card" size={15} />
                              Reservar y pagar
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="service-detail__actions">
                      {!service.plans && (
                        <Button
                          to={bookingHref}
                          variant="primary"
                          size="sm"
                          onClick={() => trackCta(`service_book_${service.id}`, '/services')}
                        >
                          <Icon name="calendar" size={16} />
                          {isBookable ? 'Agendar sesión' : 'Agendar Discovery Call gratuita'}
                        </Button>
                      )}
                      <Button
                        to={`/contact?service=${service.id}&source=services-page`}
                        variant="secondary"
                        size="sm"
                        onClick={() => trackCta(`service_contact_${service.id}`, '/services')}
                      >
                        Solicitar información
                      </Button>
                    </div>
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
            );
          })}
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
          <div className="partner__actions">
            <Button
              to="/booking?service=discovery-call"
              variant="primary"
              size="lg"
              onClick={() => trackCta('partner_book_discovery', '/services')}
            >
              <Icon name="calendar" size={18} />
              Agendar Discovery Call
            </Button>
            <Button
              to="/contact?service=partner&source=services-partner"
              variant="secondary"
              size="lg"
              onClick={() => trackCta('partner_contact', '/services')}
            >
              Solicitar información
            </Button>
          </div>
        </div>
      </Section>

      <CtaSection />
    </>
  );
}
