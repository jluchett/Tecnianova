import Container from '../Container/Container.jsx';
import './Section.css';

export default function Section({
  id,
  tone = 'default',
  eyebrow,
  title,
  description,
  align = 'center',
  className = '',
  children,
  ...rest
}) {
  const classes = ['section', `section--${tone}`, className]
    .filter(Boolean)
    .join(' ');

  const hasHeader = Boolean(eyebrow || title || description);

  return (
    <section id={id} className={classes} {...rest}>
      <Container>
        {hasHeader && (
          <header className={`section__header section__header--${align}`}>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && <h2 className="section__title">{title}</h2>}
            {description && <p className="section__description">{description}</p>}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}
