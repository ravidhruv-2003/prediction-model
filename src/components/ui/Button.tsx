import React from 'react';
import clsx from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = ({ children, variant = 'primary', size = 'md', className, ...props }: ButtonProps) => {
  const baseStyle = "inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-text-primary text-dark-bg hover:bg-white border border-transparent",
    secondary: "bg-dark-surface border border-dark-border text-text-primary hover:bg-dark-surface-secondary",
    danger: "bg-status-critical/10 border border-status-critical/20 text-status-critical hover:bg-status-critical hover:text-white",
    ghost: "text-text-secondary hover:text-text-primary hover:bg-dark-surface-secondary/50",
  };
  
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  return (
    <button className={clsx(baseStyle, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
};
