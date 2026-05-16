import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import Skeleton from './Skeleton';

const TONES = {
  primary: { iconWrap: 'bg-primary-fixed text-primary', value: 'text-primary' },
  secondary: {
    iconWrap: 'bg-secondary-fixed text-secondary',
    value: 'text-secondary',
  },
  tertiary: {
    iconWrap: 'bg-tertiary-fixed text-tertiary',
    value: 'text-tertiary',
  },
  error: {
    iconWrap: 'bg-error-container text-on-error-container',
    value: 'text-error',
  },
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  trend,
  tone = 'primary',
  urgent = false,
  loading = false,
}) => {
  const t = TONES[tone] ?? TONES.primary;
  const trendUp = typeof trend === 'number' ? trend >= 0 : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'p-6 sm:p-8 rounded-3xl border shadow-sm backdrop-blur-xl transition-all hover:-translate-y-1',
        urgent
          ? 'bg-error-container/10 border-error/20'
          : 'bg-surface/80 border-outline-variant/30',
      )}
    >
      <div className="flex justify-between items-start mb-6">
        <div className={cn('p-3 rounded-2xl', t.iconWrap, urgent && 'animate-pulse')}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
        {trend !== undefined && trend !== null && (
          <span
            className={cn(
              'flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold',
              trendUp
                ? 'text-emerald-600 bg-emerald-50'
                : 'text-error bg-error-container/40',
            )}
          >
            {trendUp ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-sm font-bold text-on-surface-variant opacity-80 mb-1">
        {label}
      </p>
      {loading ? (
        <Skeleton className="h-10 w-32 mt-1" />
      ) : (
        <h4 className={cn('font-display-xl text-[36px] leading-tight', t.value)}>
          {value}
        </h4>
      )}
    </motion.div>
  );
};

export default StatCard;
