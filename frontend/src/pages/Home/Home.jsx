import Hero from '../../components/sections/Hero/Hero.jsx';
import Problems from '../../components/sections/Problems/Problems.jsx';
import Services from '../../components/sections/Services/Services.jsx';
import AiSection from '../../components/sections/AiSection/AiSection.jsx';
import Methodology from '../../components/sections/Methodology/Methodology.jsx';
import WhyTecnianova from '../../components/sections/WhyTecnianova/WhyTecnianova.jsx';
import CtaSection from '../../components/sections/CtaSection/CtaSection.jsx';
import Seo from '../../components/Seo/Seo.jsx';

export default function Home() {
  return (
    <>
      <Seo
        title="Tecnología e Inteligencia Artificial aplicadas a resultados reales"
        path="/"
      />
      <Hero />
      <Problems />
      <Services />
      <AiSection />
      <Methodology />
      <WhyTecnianova />
      <CtaSection />
    </>
  );
}
