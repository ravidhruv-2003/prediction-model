import React from 'react';
import { Card } from './Card';
import { Badge } from './Badge';
import clsx from 'clsx';

interface MetricProps {
  title: string;
  value: string | number;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export const Metric = ({ title, value, trend, icon, subtitle, className }: MetricProps) => {
  return (
    <Card className={clsx("flex flex-col relative overflow-hidden group", className)}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-semibold text-text-secondary tracking-wide">{title}</h3>
        {icon && <div className="text-text-muted group-hover:text-text-primary transition-colors">{icon}</div>}
      </div>
      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-bold text-text-primary tracking-tight">{value}</span>
        {trend && (
          <Badge status={trend.isPositive ? 'success' : 'critical'}>
            {trend.value}
          </Badge>
        )}
      </div>
      {subtitle && (
        <p className="mt-2 text-xs text-text-muted truncate">{subtitle}</p>
      )}
    </Card>
  );
};
