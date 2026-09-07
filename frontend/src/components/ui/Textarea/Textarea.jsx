import '../Field/Field.css';

export default function Textarea({ invalid = false, className = '', ...rest }) {
  const classes = ['textarea', invalid ? 'textarea--invalid' : '', className]
    .filter(Boolean)
    .join(' ');

  return <textarea className={classes} {...rest} />;
}
