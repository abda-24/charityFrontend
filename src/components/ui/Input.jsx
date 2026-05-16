import { forwardRef, useId } from 'react';
import { cn } from '../../utils/cn';

const Input = forwardRef(
  ({ label, error, icon: Icon, className, id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div className="space-y-2">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-body-md font-semibold text-on-surface"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={!!error}
            className={cn(
              'w-full bg-surface-container-lowest border rounded-xl py-3 transition-colors outline-none',
              'text-on-surface placeholder:text-outline-variant text-body-md',
              'focus:ring-1 focus:ring-primary focus:border-primary',
              Icon ? 'px-12' : 'px-4',
              error
                ? 'border-error focus:ring-error focus:border-error'
                : 'border-outline-variant',
              className,
            )}
            {...props}
          />
        </div>
        {error && <p className="text-error text-sm">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';

export default Input;
