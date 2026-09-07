import './Card.css';

export default function Card({ hover = false, className = '', children, ...rest }) {
  const classes = ['card', hover ? 'card--hover' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
