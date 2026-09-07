import Section from '../../ui/Section/Section.jsx';
import Button from '../../ui/Button/Button.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import './AiSection.css';

const USE_CASES = [
  'Asistentes internos para consultar información',
  'Procesamiento y clasificación documental',
  'Automatización inteligente de procesos',
  'Análisis de grandes volúmenes de información',
];

export default function AiSection() {
  return (
    <Section
      id="ia"
      tone="light"
      eyebrow="Inteligencia Artificial"
      title="IA aplicada a resultados reales"
      description="La Inteligencia Artificial no debe implementarse porque está de moda. Debe utilizarse cuando aporta valor real."
    >
      <div className="ai__grid">
        <div className="ai__content">
          <ul className="ai__list" role="list">
            {USE_CASES.map((item) => (
              <li key={item} className="ai__item">
                <span className="ai__check">
                  <Icon name="check" size={16} />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <Button to="/services" variant="primary" size="lg" className="ai__cta">
            Conoce más sobre IA aplicada
          </Button>
        </div>

        <aside className="ai__aside">
          <blockquote className="ai__quote">
            <p className="ai__quote-text">Analizar primero. Implementar después. Medir siempre.</p>
            <footer className="ai__quote-footer">— Principio de Tecnianova</footer>
          </blockquote>
        </aside>
      </div>
    </Section>
  );
}
