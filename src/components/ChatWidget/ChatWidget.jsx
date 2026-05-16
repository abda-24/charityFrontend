import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useChat } from '../../hooks/useChat';
import { PATHS } from '../../constants/routes';
import ChatPanel from './ChatPanel';

const FAB_CLASSES =
  'fixed bottom-4 right-4 z-50 w-14 h-14 rounded-full bg-primary text-on-primary shadow-lg hover:shadow-xl flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30';

const LaunchButton = ({ onClick, ariaLabel, title }) => {
  const { t } = useTranslation();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || t('chat.fabAriaLabel')}
      title={title || t('chat.title')}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.7 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={FAB_CLASSES}
    >
      <span className="material-symbols-outlined text-3xl leading-none">smart_toy</span>
    </motion.button>
  );
};

const LoginPrompt = ({ onClose, onLogin }) => {
  const { t } = useTranslation();
  return (
    <motion.section
      role="dialog"
      aria-label={t('chat.login.dialogAriaLabel')}
      aria-modal="false"
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className="fixed bottom-4 right-4 z-50 w-[min(320px,calc(100vw-2rem))] bg-surface border border-outline-variant/60 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
    >
      <header className="flex items-center gap-2 px-3 py-2.5 bg-primary text-on-primary shrink-0">
        <div className="w-9 h-9 rounded-full bg-on-primary/15 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-xl leading-none">smart_toy</span>
        </div>
        <p className="flex-1 font-bold text-sm leading-tight truncate">{t('chat.login.title')}</p>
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
      <div className="px-4 py-5 flex flex-col items-center text-center gap-3 bg-surface-container-low">
        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl leading-none">lock</span>
        </div>
        <p className="text-sm font-semibold text-on-surface leading-relaxed">
          {t('chat.login.prompt')}
        </p>
        <p className="text-xs text-on-surface-variant leading-relaxed">
          {t('chat.login.description')}
        </p>
        <button
          type="button"
          onClick={onLogin}
          className="mt-1 w-full px-4 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold shadow-sm hover:shadow-md active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
        >
          {t('chat.login.button')}
        </button>
      </div>
    </motion.section>
  );
};

const AuthenticatedChat = () => {
  const chat = useChat();
  return (
    <AnimatePresence initial={false} mode="wait">
      {chat.isOpen ? (
        <ChatPanel
          key="panel"
          isMinimized={chat.isMinimized}
          messages={chat.messages}
          sending={chat.sending}
          loadingHistory={chat.loadingHistory}
          error={chat.error}
          onClose={chat.close}
          onToggleMinimize={chat.toggleMinimize}
          onNewConversation={chat.newConversation}
          onSend={chat.sendMessage}
          onClearError={chat.clearError}
          maxMessageLength={chat.maxMessageLength}
        />
      ) : (
        <LaunchButton key="fab" onClick={chat.open} />
      )}
    </AnimatePresence>
  );
};

const UnauthenticatedChat = () => {
  const { t } = useTranslation();
  const [showPrompt, setShowPrompt] = useState(false);
  const navigate = useNavigate();

  const handleLogin = () => {
    setShowPrompt(false);
    navigate(PATHS.LOGIN);
  };

  return (
    <AnimatePresence initial={false} mode="wait">
      {showPrompt ? (
        <LoginPrompt
          key="login-prompt"
          onClose={() => setShowPrompt(false)}
          onLogin={handleLogin}
        />
      ) : (
        <LaunchButton
          key="fab"
          onClick={() => setShowPrompt(true)}
          ariaLabel={t('chat.login.fabAriaLabel')}
          title={t('chat.login.fabTitle')}
        />
      )}
    </AnimatePresence>
  );
};

const ChatWidget = () => {
  const { user } = useAuth();
  return user ? <AuthenticatedChat /> : <UnauthenticatedChat />;
};

export default ChatWidget;
