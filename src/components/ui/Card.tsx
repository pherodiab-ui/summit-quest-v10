import React from 'react';

export type CardVariant = 'default' | 'adventure' | 'learning' | 'subtle';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg' | 'none';
  interactive?: boolean;
  variant?: CardVariant;
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'sq-surface-elevated border border-[var(--border-subtle)]',
  adventure: 'sq-adventure-surface border border-[var(--border-subtle)]',
  learning: 'sq-learning-workspace',
  subtle: 'bg-[var(--bg-subtle)]/75 border border-[var(--border-subtle)]',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  interactive = false,
  variant = 'default',
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={`rounded-xl transition-[border-color,box-shadow,transform] duration-150 ease-out ${VARIANT_CLASSES[variant]} ${
        interactive
          ? 'hover:border-[var(--border-strong)] hover:-translate-y-0.5 hover:shadow-md'
          : ''
      } ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
