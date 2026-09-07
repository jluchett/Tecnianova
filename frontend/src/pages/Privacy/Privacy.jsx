import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Seo from '../../components/Seo/Seo.jsx';
import { siteConfig } from '../../config/site.js';
import '../Legal/Legal.css';

const legal = siteConfig.legal;

export default function Privacy() {
  return (
    <>
      <Seo title="Política de Privacidad" path="/privacy" />
      <PageHeader
        eyebrow="Legal"
        title="Política de Privacidad"
        description="Cómo recogemos, usamos y protegemos tu información."
      />

      <Section tone="light" align="left">
        <div className="legal">
          <p className="legal__updated">Última actualización: Septiembre de 2026</p>

          <h2>1. Responsable del tratamiento</h2>
          <p>
            <strong>{legal.entityName}</strong> (en adelante, «TECNIANOVA»), con operación 100 %
            remota y domicilio en {legal.country}, es responsable del tratamiento de los datos
            personales recogidos a través de este sitio web.
          </p>
          <p>Representante legal: {legal.representative}.</p>
          <p>
            Correo de contacto: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
          </p>

          <h2>2. Datos que recogemos</h2>
          <p>Recogemos únicamente los datos que nos proporcionas de forma voluntaria:</p>
          <ul>
            <li>Nombre y apellidos.</li>
            <li>Correo electrónico.</li>
            <li>Empresa y país (opcionales).</li>
            <li>Tipo de necesidad y contenido del mensaje.</li>
          </ul>

          <h2>3. Finalidad del tratamiento</h2>
          <p>Utilizamos tus datos para:</p>
          <ul>
            <li>Responder a tus solicitudes de contacto e información.</li>
            <li>Gestionar consultas, propuestas y el proceso comercial.</li>
            <li>Mejorar nuestros servicios y la experiencia del sitio.</li>
          </ul>

          <h2>4. Base legal</h2>
          <p>
            El tratamiento se realiza con tu consentimiento y de conformidad con la Ley 1581 de
            2012 (protección de datos personales) y sus decretos reglamentarios, aplicables en
            Colombia.
          </p>

          <h2>5. Conservación de los datos</h2>
          <p>
            Conservamos tus datos durante el tiempo necesario para atender tu solicitud y cumplir
            con las obligaciones legales aplicables. Pasado ese plazo, los eliminamos o
            anonimizamos.
          </p>

          <h2>6. Tus derechos (Habeas Data)</h2>
          <p>De acuerdo con la normativa colombiana, puedes ejercer los siguientes derechos:</p>
          <ul>
            <li>Conocer, actualizar y rectificar tus datos.</li>
            <li>Solicitar prueba de la autorización otorgada.</li>
            <li>Ser informado sobre el uso que se da a tus datos.</li>
            <li>Revocar la autorización y/o solicitar la supresión.</li>
            <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC).</li>
          </ul>
          <p>
            Para ejercerlos, escríbenos a{' '}
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
          </p>

          <h2>7. Cookies</h2>
          <p>
            Este sitio puede utilizar cookies técnicas y de análisis para su correcto
            funcionamiento y para medir de forma agregada cómo se utiliza. Puedes gestionar o
            desactivar las cookies desde la configuración de tu navegador.
          </p>

          <h2>8. Seguridad</h2>
          <p>
            Aplicamos medidas técnicas y organizativas razonables para proteger tus datos frente a
            accesos no autorizados, pérdida o alteración. No obstante, ningún sistema es
            completamente infalible.
          </p>

          <h2>9. Cambios en esta política</h2>
          <p>
            Podemos actualizar esta política para reflejar cambios en nuestros servicios o en la
            normativa. La versión vigente estará siempre disponible en esta página.
          </p>

          <h2>10. Contacto</h2>
          <p>
            Si tienes dudas sobre esta política, escríbenos a{' '}
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> o{' '}
            <a href={siteConfig.whatsappLink} target="_blank" rel="noreferrer">
              WhatsApp
            </a>.
          </p>
        </div>
      </Section>
    </>
  );
}
