import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

const EmptyState = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}) => {
  const { t } = useTranslation();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'flex flex-col items-center justify-center text-center gap-3 py-16 px-6',
        className,
      )}
    >
      <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center">
        <Icon className="w-8 h-8 text-on-surface-variant opacity-60" />
      </div>
      <h4 className="font-headline-sm text-headline-sm text-on-surface">
        {title ?? t('ui.emptyState.title')}
      </h4>
      {description && (
        <p className="text-on-surface-variant text-body-md max-w-sm">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </motion.div>
  );
};

export const ErrorState = ({ message, onRetry, className }) => {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center gap-3 py-16 px-6',
        className,
      )}
    >
      <div className="w-16 h-16 rounded-full bg-error-container flex items-center justify-center">
        <span className="material-symbols-outlined text-on-error-container text-3xl">
          error
        </span>
      </div>
      <h4 className="font-headline-sm text-headline-sm text-on-surface">
        {t('ui.errorState.title')}
      </h4>
      <p className="text-on-surface-variant text-body-md max-w-sm">
        {message || t('ui.errorState.defaultMsg')}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 text-primary font-bold hover:underline"
        >
          {t('ui.errorState.retry')}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
