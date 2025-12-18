import React from 'react';

interface AvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'md', className = '' }) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
  };

  const getInitials = (n: string) => {
    return n.split(' ').map(part => part[0]).join('').substring(0, 2).toUpperCase();
  };

  // Dark Theme Colors: Darker backgrounds with high contrast text
  const colors = [
    'bg-red-900/60 text-red-200 border border-red-800',
    'bg-green-900/60 text-green-200 border border-green-800',
    'bg-blue-900/60 text-blue-200 border border-blue-800',
    'bg-yellow-900/60 text-yellow-200 border border-yellow-800',
    'bg-purple-900/60 text-purple-200 border border-purple-800',
    'bg-pink-900/60 text-pink-200 border border-pink-800',
  ];
  
  const colorIndex = name.length % colors.length;

  return (
    <div className={`rounded-full flex items-center justify-center font-bold ${colors[colorIndex]} ${sizeClasses[size]} ${className}`}>
      {getInitials(name)}
    </div>
  );
};