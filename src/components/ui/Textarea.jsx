import { forwardRef, useId } from 'react';
import { cn } from '../../utils/cn';

const Textarea = forwardRef(
  ({ label, error, className, id, rows = 4, ...props }, ref) => {
    const autoId = useId();
    const fieldId = id ?? autoId;

    return (
      <div className="space-y-2">
        {label && (
          <label
            htmlFor={fieldId}
            className="block text-body-md font-semibold text-on-surface"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={!!error}
          className={cn(
            'w-full bg-surface-container-lowest border rounded-xl py-3 px-4 transition-colors outline-none resize-y',
            'text-on-surface placeholder:text-outline-variant text-body-md',
            'focus:ring-1 focus:ring-primary focus:border-primary',
            error
              ? 'border-error focus:ring-error focus:border-error'
              : 'border-outline-variant',
            className,
          )}
          {...props}
        />
        {error && <p className="text-error text-sm">{error}</p>}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export default Textarea;
