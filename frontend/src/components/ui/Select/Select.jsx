import '../Field/Field.css';

export default function Select({ invalid = false, className = '', children, ...rest }) {
  const classes = ['select', invalid ? 'select--invalid' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <select className={classes} {...rest}>
      {children}
    </select>
  );
}
