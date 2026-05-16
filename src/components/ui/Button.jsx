import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const VARIANTS = {
  primary:
    'bg-primary text-on-primary shadow-sm hover:bg-primary-container hover:shadow-md',
  secondary:
    'bg-secondary text-on-secondary shadow-sm hover:opacity-90 hover:shadow-md',
  outline:
    'border border-outline-variant text-on-surface bg-surface hover:bg-surface-container-low',
  ghost: 'text-on-surface-variant hover:bg-surface-container-high hover:text-primary',
  danger: 'bg-error text-on-error shadow-sm hover:opacity-90 hover:shadow-md',
};

const SIZES = {
  sm: 'text-sm px-3 py-2 gap-1.5 rounded-lg',
  md: 'text-body-md px-5 py-2.5 gap-2 rounded-xl',
  lg: 'text-body-lg px-7 py-3.5 gap-2.5 rounded-xl',
};

const ICON_SIZES = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-5 h-5' };

const Button = forwardRef(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;
    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        className={cn(
          'inline-flex items-center justify-center font-bold transition-all duration-200 outline-none',
          'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          'disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none',
          VARIANTS[variant] ?? VARIANTS.primary,
          SIZES[size] ?? SIZES.md,
          className,
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className={cn('animate-spin', ICON_SIZES[size])} />
        ) : (
          LeftIcon && <LeftIcon className={ICON_SIZES[size]} />
        )}
        {children}
        {!loading && RightIcon && <RightIcon className={ICON_SIZES[size]} />}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';

export default Button;
