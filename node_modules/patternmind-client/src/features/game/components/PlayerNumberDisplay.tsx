import React from 'react';

interface PlayerNumberDisplayProps {
  playerNumber: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PlayerNumberDisplay({ playerNumber, size = 'md', className = '' }: PlayerNumberDisplayProps) {
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <span className={`inline-flex items-center justify-center rounded-full bg-primary-600/20 text-primary-300 font-mono font-bold border border-primary-500/30 ${sizeClasses[size]} ${className}`}>
      #{playerNumber}
    </span>
  );
}
