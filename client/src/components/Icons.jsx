import React from 'react';

const baseProps = (size = 18, color = 'currentColor') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const ShieldIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export const SearchIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

export const PhoneIcon = ({ size = 17, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export const MapPinIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

export const NavigationIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <polygon points="3 11 22 2 13 21 11 13 3 11" />
  </svg>
);

export const CrosshairIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="7" />
    <line x1="12" y1="2" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="2" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="22" y2="12" />
  </svg>
);

export const FlameIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

export const AlertTriangleIcon = ({ size = 17, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export const MessageIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

export const ShareIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

export const ListIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

export const CloseIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const VolumeIcon = ({ muted = false, size = 16, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    {muted ? (
      <>
        <line x1="22" y1="9" x2="16" y2="15" />
        <line x1="16" y1="9" x2="22" y2="15" />
      </>
    ) : (
      <>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </>
    )}
  </svg>
);

export const PlusIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const SendIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg {...baseProps(size, color)}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

export const ChevronIcon = ({ direction = 'down', size = 16, color = 'currentColor' }) => {
  const rot = { down: 0, left: 90, up: 180, right: -90 }[direction] || 0;
  return (
    <svg {...baseProps(size, color)} style={{ transform: `rotate(${rot}deg)` }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
};

export const TurnArrowIcon = ({ kind = 'straight', size = 24, color = 'currentColor' }) => {
  if (kind === 'arrive') {
    return <MapPinIcon size={size} color={color} />;
  }
  if (kind === 'left') {
    return (
      <svg {...baseProps(size, color)}>
        <polyline points="9 14 4 9 9 4" />
        <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
      </svg>
    );
  }
  if (kind === 'right') {
    return (
      <svg {...baseProps(size, color)}>
        <polyline points="15 14 20 9 15 4" />
        <path d="M4 20v-7a4 4 0 0 1 4-4h12" />
      </svg>
    );
  }
  if (kind === 'slight-left') {
    return (
      <svg {...baseProps(size, color)}>
        <polyline points="8 7 8 3 12 3" />
        <path d="M16 21v-6l-8-8" />
      </svg>
    );
  }
  if (kind === 'slight-right') {
    return (
      <svg {...baseProps(size, color)}>
        <polyline points="16 7 16 3 12 3" />
        <path d="M8 21v-6l8-8" />
      </svg>
    );
  }
  if (kind === 'uturn') {
    return (
      <svg {...baseProps(size, color)}>
        <polyline points="9 14 4 19 9 24" />
        <path d="M18 20V9a5 5 0 0 0-10 0v10" />
      </svg>
    );
  }
  if (kind === 'roundabout') {
    return (
      <svg {...baseProps(size, color)}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 20v-4" />
        <path d="M12 8V3" />
        <polyline points="9 6 12 3 15 6" />
      </svg>
    );
  }
  return (
    <svg {...baseProps(size, color)}>
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
};
