import Section from '../../ui/Section/Section.jsx';
import Card from '../../ui/Card/Card.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import { problems } from '../../../data/company.js';
import './Problems.css';

export default function Problems() {
  return (
    <Section
      id="problemas"
      tone="light"
      eyebrow="El problema"
      title="¿Te suena familiar?"
      description="Muchas empresas y profesionales saben que la tecnología puede ayudarles, pero no tienen claro por dónde empezar."
    >
      <div className="problems__grid">
        {problems.map((problem) => (
          <Card key={problem.title} className="problems__card">
            <div className="problems__icon">
              <Icon name={problem.icon} size={24} />
            </div>
            <h3 className="problems__title">{problem.title}</h3>
            <p className="problems__text">{problem.description}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}
