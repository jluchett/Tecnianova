import Card from '../../ui/Card/Card.jsx';
import Badge from '../../ui/Badge/Badge.jsx';
import Icon from '../../ui/Icon/Icon.jsx';
import './ServiceCard.css';

export default function ServiceCard({ service }) {
  return (
    <Card hover className="service-card">
      <div className="service-card__icon">
        <Icon name={service.icon} size={24} />
      </div>
      <h3 className="service-card__title">{service.title}</h3>
      <p className="service-card__text">{service.short}</p>
      {service.badge && (
        <Badge tone="neutral" className="service-card__badge">
          {service.badge}
        </Badge>
      )}
    </Card>
  );
}
