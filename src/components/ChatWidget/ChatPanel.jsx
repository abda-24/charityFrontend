import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';
import ChatMessage from './ChatMessage';
import TypingIndicator from './TypingIndicator';

const EmptyState = () => {
  const { t } = useTranslation();
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 gap-3 text-on-surface-variant">
      <div className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
        <span className="material-symbols-outlined text-3xl leading-none">smart_toy</span>
      </div>
      <div>
        <p className="text-on-surface font-semibold text-sm">{t('chat.emptyQuestion')}</p>
        <p className="text-xs mt-1">{t('chat.emptyDescription')}</p>
      </div>
    </div>
  );
};

const ChatPanel = ({
  isMinimized,
  messages,
  sending,
  loadingHistory,
  error,
  onClose,
  onToggleMinimize,
  onNewConversation,
  onSend,
  onClearError,
  maxMessageLength,
}) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (!isMinimized) {
      inputRef.current?.focus();
    }
  }, [isMinimized]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const behavior = isFirstMount.current ? 'auto' : 'smooth';
    isFirstMount.current = false;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, [messages.length, sending, isMinimized]);

  const submit = (e) => {
    e?.preventDefault?.();
    const text = draft.trim();
    if (!text || sending) return;
    onSend(text);
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = draft.trim().length > 0 && !sending;
  const charCount = draft.length;
  const overLimit = charCount > maxMessageLength;

  return (
    <motion.section
      role="dialog"
      aria-label={t('chat.windowAriaLabel')}
      aria-modal="false"
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'fixed bottom-4 right-4 z-50',
        'w-[min(380px,calc(100vw-2rem))]',
        'bg-surface border border-outline-variant/60 rounded-2xl shadow-2xl overflow-hidden',
        'flex flex-col',
        isMinimized ? 'h-auto' : 'h-[min(560px,calc(100vh-7rem))]',
      )}
    >
      {/* Header */}
      <header className="flex items-center gap-2 px-3 py-2.5 bg-primary text-on-primary shrink-0">
        <div className="w-9 h-9 rounded-full bg-on-primary/15 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-xl leading-none">smart_toy</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm leading-tight truncate">{t('chat.title')}</p>
          <p className="text-[11px] opacity-85 leading-tight truncate">{t('chat.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={onNewConversation}
          aria-label={t('chat.newConversation')}
          title={t('chat.newConversation')}
          className="w-8 h-8 rounded-full hover:bg-on-primary/15 flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-xl leading-none">edit_square</span>
        </button>
        <button
          type="button"
          onClick={onToggleMinimize}
          aria-label={isMinimized ? t('chat.expand') : t('chat.minimize')}
          title={isMinimized ? t('chat.expand') : t('chat.minimize')}
          className="w-8 h-8 rounded-full hover:bg-on-primary/15 flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-xl leading-none">
            {isMinimized ? 'expand_less' : 'remove'}
          </span>
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('chat.close')}
          title={t('chat.close')}
          className="w-8 h-8 rounded-full hover:bg-on-primary/15 flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-xl leading-none">close</span>
        </button>
      </header>

      {!isMinimized && (
        <>
          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 px-3 py-2 bg-error-container text-on-error-container text-xs border-b border-outline-variant/40 shrink-0">
              <span className="material-symbols-outlined text-base leading-none">error</span>
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={onClearError}
                aria-label={t('chat.dismissAlert')}
                className="hover:opacity-70"
              >
                <span className="material-symbols-outlined text-base leading-none">close</span>
              </button>
            </div>
          )}

          {/* Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-surface-container-low"
          >
            {loadingHistory && messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-on-surface-variant gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm">{t('chat.loadingHistory')}</span>
              </div>
            ) : messages.length === 0 ? (
              <EmptyState />
            ) : (
              messages.map((m) => <ChatMessage key={m.id} message={m} />)
            )}
            {sending && (
              <div className="flex w-full">
                <div className="me-auto">
                  <TypingIndicator />
                </div>
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={submit}
            className="flex items-end gap-2 p-2.5 border-t border-outline-variant/40 bg-surface shrink-0"
          >
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('chat.inputPlaceholder')}
              rows={1}
              maxLength={maxMessageLength + 200}
              aria-label={t('chat.inputAriaLabel')}
              className={cn(
                'flex-1 resize-none bg-surface-container-low border border-outline-variant/60 rounded-xl px-3 py-2 text-sm text-on-surface',
                'placeholder:text-outline outline-none transition-colors',
                'focus:border-primary focus:ring-2 focus:ring-primary/20',
                'max-h-32',
                overLimit && 'border-error focus:border-error focus:ring-error/20',
              )}
              style={{ minHeight: '40px' }}
            />
            <button
              type="submit"
              disabled={!canSend || overLimit}
              aria-label={t('chat.send')}
              className={cn(
                'shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all',
                'bg-primary text-on-primary shadow-sm hover:shadow-md active:scale-95',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100',
              )}
            >
              {sending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span className="material-symbols-outlined text-xl leading-none">send</span>
              )}
            </button>
          </form>
          {overLimit && (
            <p className="px-3 pb-2 text-[11px] text-error shrink-0">
              {t('chat.overLimit', { count: maxMessageLength })}
            </p>
          )}
        </>
      )}
    </motion.section>
  );
};

export default ChatPanel;
