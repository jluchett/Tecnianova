import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Seo from '../../components/Seo/Seo.jsx';
import { siteConfig } from '../../config/site.js';
import '../Legal/Legal.css';

const legal = siteConfig.legal;

export default function Terms() {
  return (
    <>
      <Seo title="Términos de Servicio" path="/terms" />
      <PageHeader
        eyebrow="Legal"
        title="Términos de Servicio"
        description="Condiciones que regulan el uso de este sitio y de los servicios de Tecnianova."
      />

      <Section tone="light" align="left">
        <div className="legal">
          <p className="legal__updated">Última actualización: Septiembre de 2026</p>

          <h2>1. Aceptación de los términos</h2>
          <p>
            TECNIANOVA es una marca operada por <strong>{legal.entityName}</strong>. Al acceder y
            utilizar este sitio web aceptas estos Términos de Servicio. Si no estás de acuerdo con
            ellos, te pedimos que no utilices el sitio.
          </p>

          <h2>2. Servicios</h2>
          <p>
            TECNIANOVA ofrece servicios de consultoría tecnológica, diagnóstico de oportunidades,
            Inteligencia Artificial aplicada, automatización de procesos, desarrollo de soluciones
            y mentoría. El alcance específico de cada servicio se define en cada propuesta o
            acuerdo individual.
          </p>

          <h2>3. Propiedad intelectual</h2>
          <p>
            El contenido del sitio —textos, marca, logotipos y diseño— es propiedad de TECNIANOVA o
            de sus respectivos titulares y está protegido por la normativa aplicable. No está
            permitida su reproducción o uso sin autorización previa.
          </p>

          <h2>4. Uso permitido</h2>
          <p>Te comprometes a utilizar el sitio de forma lícita y a no:</p>
          <ul>
            <li>Intentar acceder a áreas o sistemas no autorizados.</li>
            <li>Interferir en el correcto funcionamiento del sitio.</li>
            <li>Utilizar el contenido con fines fraudulentos o ilícitos.</li>
          </ul>

          <h2>5. Pagos y facturación</h2>
          <p>
            Algunos servicios pueden requerir pago. Las condiciones de precio, pago y reembolso se
            establecerán en cada acuerdo o al momento de la contratación. Las transacciones online
            se procesan a través de proveedores de pago externos.
          </p>

          <h2>6. Responsabilidad y garantías</h2>
          <p>
            TECNIANOVA se esfuerza por mantener la información del sitio actualizada y correcta,
            pero no garantiza que esté libre de errores u omisiones. El sitio se ofrece «tal como
            está».
          </p>

          <h2>7. Limitación de responsabilidad</h2>
          <p>
            En la máxima medida permitida por la ley, TECNIANOVA no será responsable de daños
            indirectos o consecuentes derivados del uso del sitio o de la imposibilidad de
            utilizarlo.
          </p>

          <h2>8. Modificaciones</h2>
          <p>
            Podemos actualizar estos términos en cualquier momento. Los cambios entrarán en vigor
            al publicarse en esta página.
          </p>

          <h2>9. Legislación aplicable</h2>
          <p>
            Estos términos se rigen por las leyes de la República de {legal.country}. Cualquier
            controversia se someterá a la jurisdicción competente en {legal.country}.
          </p>

          <h2>10. Contacto</h2>
          <p>
            Para cualquier consulta sobre estos términos, escríbenos a{' '}
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
          </p>
        </div>
      </Section>
    </>
  );
}
