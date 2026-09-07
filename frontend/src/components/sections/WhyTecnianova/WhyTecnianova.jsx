import Section from '../../ui/Section/Section.jsx';
import Card from '../../ui/Card/Card.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import { values } from '../../../data/company.js';
import './WhyTecnianova.css';

export default function WhyTecnianova() {
  return (
    <Section
      id="confianza"
      tone="light"
      eyebrow="Por qué Tecnianova"
      title="Un aliado tecnológico en el que confiar"
      description="Combinamos experiencia técnica, pensamiento estratégico e Inteligencia Artificial, siempre con responsabilidad y transparencia."
    >
      <div className="why__grid">
        {values.map((value) => (
          <Card key={value.title} className="why__card">
            <div className="why__icon">
              <Icon name={value.icon} size={24} />
            </div>
            <h3 className="why__title">{value.title}</h3>
            <p className="why__text">{value.description}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}
