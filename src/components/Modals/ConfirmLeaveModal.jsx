import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const ConfirmLeaveModal = ({ open, message, onConfirm, onCancel }) => {
  const { t } = useTranslation();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onCancel}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            className="bg-surface rounded-3xl shadow-2xl w-full max-w-md p-6 text-start"
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 mb-5">
              <span className="w-12 h-12 rounded-2xl bg-error/10 text-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">report</span>
              </span>
              <div>
                <h3 className="font-bold text-lg text-on-surface mb-1">
                  {t('confirmLeave.unsavedTitle')}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{message}</p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-bold text-sm hover:bg-surface-container-highest transition-colors"
              >
                {t('confirmLeave.stayOnPage')}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-5 py-2.5 rounded-xl bg-error text-white font-bold text-sm hover:opacity-90 transition-opacity"
              >
                {t('confirmLeave.leaveWithout')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmLeaveModal;
