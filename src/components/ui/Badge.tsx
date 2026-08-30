import React from 'react';
import clsx from 'clsx';

type Status = 'success' | 'warning' | 'critical' | 'info' | 'default';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: Status;
}

export const Badge = ({ children, status = 'default', className, ...props }: BadgeProps) => {
  const styles = {
    success: 'bg-status-success/10 text-status-success border-status-success/20',
    warning: 'bg-status-warning/10 text-status-warning border-status-warning/20',
    critical: 'bg-status-critical/10 text-status-critical border-status-critical/20',
    info: 'bg-status-info/10 text-status-info border-status-info/20',
    default: 'bg-dark-surface-secondary text-text-secondary border-dark-border',
  };

  return (
    <span className={clsx("inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border", styles[status], className)} {...props}>
      {children}
    </span>
  );
};
