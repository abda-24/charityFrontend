import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

const formatTime = (iso, locale) => {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const AssistantAvatar = () => (
  <div
    aria-hidden="true"
    className="shrink-0 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm"
  >
    <span className="material-symbols-outlined text-xl leading-none">smart_toy</span>
  </div>
);

const ChatMessage = ({ message }) => {
  const { t, i18n } = useTranslation();
  const isUser = message.sender === 'user';
  const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-US';
  const time = formatTime(message.timestamp, locale);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="flex w-full"
    >
      <div
        className={cn(
          'flex items-end gap-2 max-w-[82%]',
          isUser ? 'ms-auto' : 'me-auto',
        )}
      >
        {!isUser && <AssistantAvatar />}
        <div className="flex flex-col min-w-0">
          <div
            className={cn(
              'px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm',
              isUser
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface',
              message.failed && 'ring-1 ring-error',
            )}
          >
            {message.content}
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-[11px] text-on-surface-variant px-1">
            {time && <span>{time}</span>}
            {message.failed && (
              <span className="flex items-center gap-1 text-error">
                <span className="material-symbols-outlined text-sm leading-none">error</span>
                {t('chat.notDelivered')}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;
