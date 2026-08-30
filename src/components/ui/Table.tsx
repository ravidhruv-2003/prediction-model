import React from 'react';
import clsx from 'clsx';

export const Table = ({ children, className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) => (
  <div className="overflow-x-auto rounded-lg border border-dark-border bg-dark-surface">
    <table className={clsx("w-full text-left text-sm text-text-secondary", className)} {...props}>
      {children}
    </table>
  </div>
);

export const Thead = ({ children, className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={clsx("text-xs uppercase text-text-muted border-b border-dark-border bg-dark-bg/50", className)} {...props}>
    {children}
  </thead>
);

export const Tbody = ({ children, className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={clsx("divide-y divide-dark-border", className)} {...props}>
    {children}
  </tbody>
);

export const Tr = ({ children, className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={clsx("hover:bg-dark-surface-secondary/80 transition-colors duration-150", className)} {...props}>
    {children}
  </tr>
);

export const Th = ({ children, className, ...props }: React.ThHTMLAttributes<HTMLTableHeaderCellElement>) => (
  <th className={clsx("px-4 py-3 font-semibold", className)} {...props}>
    {children}
  </th>
);

export const Td = ({ children, className, ...props }: React.TdHTMLAttributes<HTMLTableDataCellElement>) => (
  <td className={clsx("px-4 py-3 whitespace-nowrap", className)} {...props}>
    {children}
  </td>
);
