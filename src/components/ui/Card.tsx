import React from 'react';
import clsx from 'clsx';

export const Card = ({ children, className, noPadding = false, ...props }: React.HTMLAttributes<HTMLDivElement> & { noPadding?: boolean }) => {
  return (
    <div className={clsx("panel", !noPadding && "p-5", className)} {...props}>
      {children}
    </div>
  );
};
