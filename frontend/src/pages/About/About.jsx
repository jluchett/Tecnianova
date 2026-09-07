import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Card from '../../components/ui/Card/Card.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import Methodology from '../../components/sections/Methodology/Methodology.jsx';
import WhyTecnianova from '../../components/sections/WhyTecnianova/WhyTecnianova.jsx';
import CtaSection from '../../components/sections/CtaSection/CtaSection.jsx';
import { mission, vision, purpose, principles } from '../../data/company.js';
import Seo from '../../components/Seo/Seo.jsx';
import './About.css';

const PHILOSOPHY = [
  { icon: 'target', title: 'Propósito', text: purpose },
  { icon: 'lightbulb', title: 'Misión', text: mission },
  { icon: 'sparkles', title: 'Visión', text: vision },
];

export default function About() {
  return (
    <>
      <Seo
        title="Sobre Tecnianova"
        description="Conoce Tecnianova: propósito, misión, visión, principios y forma de trabajo de la consultora tecnológica."
        path="/about"
      />
      <PageHeader
        eyebrow="Sobre Tecnianova"
        title="Tecnología con propósito. Innovación con resultados."
        description="Tecnianova es una consultora tecnológica moderna que combina experiencia técnica, pensamiento estratégico e Inteligencia Artificial para ayudar a personas y empresas a resolver problemas reales."
      />

      <Section
        eyebrow="Filosofía"
        title="Nuestra razón de ser"
        description="No vendemos tecnología por tendencia. Identificamos problemas reales y aplicamos la tecnología para resolverlos de manera eficiente y responsable."
      >
        <div className="about__philosophy">
          {PHILOSOPHY.map((item) => (
            <Card key={item.title} className="about__philosophy-card">
              <div className="about__philosophy-icon">
                <Icon name={item.icon} size={24} />
              </div>
              <h3 className="about__philosophy-title">{item.title}</h3>
              <p className="about__philosophy-text">{item.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        tone="light"
        eyebrow="Principios"
        title="Cómo trabajamos"
        description="Seis principios guían cada proyecto y cada recomendación de Tecnianova."
      >
        <ul className="about__principles" role="list">
          {principles.map((principle) => (
            <li key={principle} className="about__principle">
              <Icon name="check-circle" size={22} />
              {principle}
            </li>
          ))}
        </ul>
      </Section>

      <Methodology />
      <WhyTecnianova />
      <CtaSection />
    </>
  );
}
