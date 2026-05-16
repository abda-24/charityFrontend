import { cn } from '../../utils/cn';

const Card = ({ hover = false, glass = false, className, children, ...props }) => (
  <div
    className={cn(
      'rounded-3xl border border-outline-variant/30 shadow-sm',
      glass ? 'glass-panel' : 'bg-surface/80 backdrop-blur-xl',
      hover && 'transition-all duration-300 hover:-translate-y-1 hover:shadow-md',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ title, subtitle, action, className }) => (
  <div
    className={cn(
      'flex items-start justify-between gap-4 p-6 sm:p-8 border-b border-outline-variant/30',
      className,
    )}
  >
    <div className="min-w-0">
      <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">
        {title}
      </h3>
      {subtitle && (
        <p className="text-on-surface-variant text-sm mt-1">{subtitle}</p>
      )}
    </div>
    {action}
  </div>
);

export const CardBody = ({ className, children }) => (
  <div className={cn('p-6 sm:p-8', className)}>{children}</div>
);

export default Card;
