import { cn } from '../../utils/cn';

const VARIANTS = {
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  error: 'bg-error-container text-on-error-container',
  info: 'bg-primary-fixed text-primary',
  neutral: 'bg-surface-container-high text-on-surface-variant',
};

const Badge = ({ variant = 'neutral', className, children, icon: Icon }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap',
      VARIANTS[variant] ?? VARIANTS.neutral,
      className,
    )}
  >
    {Icon && <Icon className="w-3.5 h-3.5" />}
    {children}
  </span>
);

export default Badge;
