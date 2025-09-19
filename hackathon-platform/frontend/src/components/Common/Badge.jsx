import React from 'react';

const Badge = ({
  children,
  variant = 'default',
  size = 'sm',
  rounded = true,
  className = ''
}) => {
  const baseClasses = 'inline-flex items-center font-medium';
  
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    primary: 'bg-primary-100 text-primary-800',
    secondary: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
    pink: 'bg-pink-100 text-pink-800',
    indigo: 'bg-indigo-100 text-indigo-800'
  };

  const sizes = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-3 py-1.5 text-sm',
    xl: 'px-4 py-2 text-base'
  };

  const roundedClasses = rounded ? 'rounded-full' : 'rounded';

  return (
    <span 
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${roundedClasses} ${className}`}
    >
      {children}
    </span>
  );
};

// Dot variant for status indicators
Badge.Dot = ({ 
  color = 'gray',
  size = 'sm',
  className = '',
  children 
}) => {
  const colors = {
    gray: 'bg-gray-400',
    red: 'bg-red-400',
    yellow: 'bg-yellow-400',
    green: 'bg-green-400',
    blue: 'bg-blue-400',
    indigo: 'bg-indigo-400',
    purple: 'bg-purple-400',
    pink: 'bg-pink-400'
  };

  const sizes = {
    xs: 'h-1.5 w-1.5',
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3'
  };

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span className={`${colors[color]} ${sizes[size]} rounded-full mr-1.5`} />
      {children}
    </span>
  );
};

export default Badge;