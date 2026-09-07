import './Container.css';

const SIZE_CLASS = {
  sm: 'container--sm',
  md: 'container--md',
  lg: 'container--lg',
  xl: 'container--xl',
  '2xl': 'container--2xl',
};

export default function Container({ size = 'xl', className = '', children, ...rest }) {
  const classes = ['container', SIZE_CLASS[size] || SIZE_CLASS.xl, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
