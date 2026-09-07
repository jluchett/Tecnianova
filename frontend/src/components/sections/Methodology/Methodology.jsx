import Section from '../../ui/Section/Section.jsx';
import { methodologySteps } from '../../../data/methodology.js';
import './Methodology.css';

export default function Methodology() {
  return (
    <Section
      id="metodologia"
      eyebrow="Metodología"
      title="Un proceso claro, de principio a fin"
      description="Trabajamos con una metodología de cinco pasos que convierte necesidades reales en soluciones medibles."
    >
      <ol className="methodology__steps">
        {methodologySteps.map((item) => (
          <li key={item.step} className="methodology__step">
            <span className="methodology__number">{item.step}</span>
            <h3 className="methodology__title">{item.title}</h3>
            <p className="methodology__text">{item.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
