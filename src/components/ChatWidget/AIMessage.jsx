import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';
import MarkdownRenderer from './MarkdownRenderer';
import QuickActionChips from './QuickActionChips';
import { useTypewriter } from './useTypewriter';

const formatTime = (iso, locale) => {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const AssistantAvatar = () => (
  <motion.div
    aria-hidden="true"
    initial={{ scale: 0.7, opacity: 0, rotate: -8 }}
    animate={{ scale: 1, opacity: 1, rotate: 0 }}
    transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
    className="relative shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-on-primary shadow-md"
    style={{
      background:
        'linear-gradient(135deg, #6750a4 0%, #4f378a 55%, #765b00 140%)',
    }}
  >
    <span
      className="absolute inset-0 rounded-full opacity-60 blur-md -z-10"
      style={{ background: 'radial-gradient(circle, rgba(103,80,164,0.45), transparent 70%)' }}
    />
    <Sparkles className="w-[18px] h-[18px]" strokeWidth={2.25} />
  </motion.div>
);

const Caret = () => (
  <motion.span
    aria-hidden="true"
    animate={{ opacity: [0.2, 1, 0.2] }}
    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
    className="inline-block w-[2px] h-[1em] align-[-0.15em] ms-[1px] bg-primary rounded-sm"
  />
);

const ActionButton = ({ label, onClick, active, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={cn(
      'inline-flex items-center justify-center w-7 h-7 rounded-full transition-all',
      'text-on-surface-variant hover:text-primary hover:bg-primary/8',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
      active && 'text-primary bg-primary/10',
    )}
  >
    {children}
  </button>
);

const bubbleVariants = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
  },
};

const AIMessage = ({
  content,
  timestamp,
  animate = true,
  animation = 'typing',
  quickActions,
  onQuickAction,
  onFeedback,
  showActions = true,
  failed = false,
}) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-US';

  const safeContent = content ?? '';
  const useTyping = animate && animation === 'typing' && !failed;

  const { displayed, done } = useTypewriter(safeContent, { enabled: useTyping });
  const visibleText = useTyping ? displayed : safeContent;
  const isComplete = useTyping ? done : true;

  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const time = formatTime(timestamp, locale);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(safeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — silently degrade */
    }
  };

  const handleFeedback = (value) => {
    const next = feedback === value ? null : value;
    setFeedback(next);
    if (next) onFeedback?.(next);
  };

  return (
    <motion.article
      layout
      variants={bubbleVariants}
      initial="initial"
      animate="animate"
      className="flex w-full"
      aria-label={t('chat.aiMessageAriaLabel')}
    >
      <div className="flex items-start gap-2.5 max-w-[88%] me-auto">
        <AssistantAvatar />

        <div className="flex flex-col min-w-0 flex-1">
          {/* Bubble */}
          <motion.div
            initial={animation === 'fade' && animate ? { opacity: 0, y: 4 } : false}
            animate={animation === 'fade' && animate ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={cn(
              'relative px-4 py-3 rounded-2xl rounded-ss-md text-sm text-on-surface',
              'shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(79,55,138,0.25)]',
              'border border-outline-variant/40',
              'break-words',
              failed && 'ring-1 ring-error border-error/40',
            )}
            style={{
              background: 'linear-gradient(180deg, #ffffff 0%, #f8f2fa 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-80"
            />
            <MarkdownRenderer source={visibleText} />
            {useTyping && !isComplete && <Caret />}
          </motion.div>

          {isComplete && quickActions?.length > 0 && (
            <QuickActionChips actions={quickActions} onSelect={onQuickAction} />
          )}

          {/* Meta row */}
          <div className="flex items-center gap-1.5 mt-1.5 px-1 text-[11px] text-on-surface-variant">
            {time && <span>{time}</span>}

            {failed && (
              <span className="flex items-center gap-1 text-error">
                <span className="material-symbols-outlined text-sm leading-none">error</span>
                {t('chat.notDelivered')}
              </span>
            )}

            {showActions && isComplete && !failed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.25 }}
                className="ms-auto flex items-center gap-0.5"
              >
                <ActionButton
                  label={copied ? t('chat.copied') : t('chat.copy')}
                  onClick={handleCopy}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </ActionButton>
                <ActionButton
                  label={t('chat.helpfulResponse')}
                  onClick={() => handleFeedback('up')}
                  active={feedback === 'up'}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </ActionButton>
                <ActionButton
                  label={t('chat.unhelpfulResponse')}
                  onClick={() => handleFeedback('down')}
                  active={feedback === 'down'}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </ActionButton>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default AIMessage;
