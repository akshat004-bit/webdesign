import React from 'react';

const Card = ({ 
  children, 
  className = '',
  padding = 'p-6',
  shadow = 'shadow-sm',
  rounded = 'rounded-lg',
  hover = false,
  onClick = null,
  disabled = false
}) => {
  const baseClasses = `bg-white border border-gray-200 ${rounded} ${shadow} ${padding}`;
  
  const hoverClasses = hover ? 'hover:shadow-md transition-shadow duration-200' : '';
  
  const clickableClasses = onClick ? 'cursor-pointer' : '';
  
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${clickableClasses} ${disabledClasses} ${className}`}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </div>
  );
};

// Card Header component
Card.Header = ({ children, className = '' }) => (
  <div className={`border-b border-gray-200 pb-4 mb-4 ${className}`}>
    {children}
  </div>
);

// Card Body component
Card.Body = ({ children, className = '' }) => (
  <div className={className}>
    {children}
  </div>
);

// Card Footer component
Card.Footer = ({ children, className = '' }) => (
  <div className={`border-t border-gray-200 pt-4 mt-4 ${className}`}>
    {children}
  </div>
);

// Card Title component
Card.Title = ({ children, className = '' }) => (
  <h3 className={`text-lg font-semibold text-gray-900 ${className}`}>
    {children}
  </h3>
);

// Card Description component
Card.Description = ({ children, className = '' }) => (
  <p className={`text-gray-600 ${className}`}>
    {children}
  </p>
);

export default Card;