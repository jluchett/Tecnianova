import { useId } from 'react';
import { Link } from 'react-router-dom';
import './Logo.css';

export default function Logo({ light = false }) {
  const rawId = useId();
  const gradientId = `tn${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <Link
      to="/"
      className={`logo${light ? ' logo--light' : ''}`}
      aria-label="Tecnianova — Ir al inicio"
    >
      <svg className="logo__mark" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0B1F3A" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill={`url(#${gradientId})`} />
        <circle cx="46" cy="18" r="4" fill="#06B6D4" />
        <text
          x="32"
          y="42"
          fontFamily="Inter, Arial, sans-serif"
          fontSize="24"
          fontWeight="700"
          fill="#FFFFFF"
          textAnchor="middle"
        >
          TN
        </text>
      </svg>
      <span className="logo__word">TECNIANOVA</span>
    </Link>
  );
}
