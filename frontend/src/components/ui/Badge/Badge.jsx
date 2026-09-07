import './Badge.css';

const TONE_CLASS = {
  primary: 'badge--primary',
  secondary: 'badge--secondary',
  accent: 'badge--accent',
  neutral: 'badge--neutral',
  success: 'badge--success',
};

export default function Badge({ tone = 'secondary', className = '', children, ...rest }) {
  const classes = ['badge', TONE_CLASS[tone] || TONE_CLASS.secondary, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
