import Container from '../../ui/Container/Container.jsx';
import './PageHeader.css';

export default function PageHeader({ eyebrow, title, description }) {
  return (
    <section className="page-header">
      <Container className="page-header__inner">
        {eyebrow && <span className="eyebrow page-header__eyebrow">{eyebrow}</span>}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
      </Container>
    </section>
  );
}
