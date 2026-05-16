import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

/**
 * Suggested follow-up actions shown beneath an assistant message. Each chip is
 * a self-contained button — parent owns dispatch via `onSelect(action)`.
 *
 * @typedef {{ id?: string, label: string, icon?: string, value?: string, tone?: 'primary' | 'neutral' | 'accent' }} QuickAction
 */

const toneStyles = {
  primary:
    'bg-primary/8 text-primary border-primary/25 hover:bg-primary/12 hover:border-primary/40',
  accent:
    'bg-tertiary/10 text-tertiary border-tertiary/30 hover:bg-tertiary/15 hover:border-tertiary/50',
  neutral:
    'bg-surface-container-high text-on-surface border-outline-variant/60 hover:bg-surface-container-highest hover:border-outline-variant',
};

const containerVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.045, delayChildren: 0.05 },
  },
};

const chipVariants = {
  initial: { opacity: 0, y: 6, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: 'easeOut' } },
};

const QuickActionChips = ({ actions, onSelect, disabled = false }) => {
  const { t } = useTranslation();
  if (!actions?.length) return null;

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="flex flex-wrap gap-1.5 mt-2.5"
      role="group"
      aria-label={t('chat.suggestedActions')}
    >
      {actions.map((action, idx) => {
        const tone = toneStyles[action.tone || 'primary'];
        return (
          <motion.button
            key={action.id || `${action.label}-${idx}`}
            type="button"
            variants={chipVariants}
            whileHover={disabled ? undefined : { y: -1 }}
            whileTap={disabled ? undefined : { scale: 0.96 }}
            onClick={() => !disabled && onSelect?.(action)}
            disabled={disabled}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-medium',
              'border transition-colors duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              tone,
            )}
          >
            {action.icon && (
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-base leading-none"
                style={{ fontVariationSettings: "'wght' 500" }}
              >
                {action.icon}
              </span>
            )}
            <span>{action.label}</span>
          </motion.button>
        );
      })}
    </motion.div>
  );
};

export default QuickActionChips;
