import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const LogoutConfirmModal = ({ open, onCancel, onConfirm, loading = false, userName }) => {
  const { t } = useTranslation();
  return (
    <Modal open={open} onClose={loading ? undefined : onCancel} size="sm">
      <div className="flex flex-col items-center text-center gap-4">
        <div className="relative w-16 h-16 rounded-full bg-error-container flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-error/10 blur-md -z-10"
          />
          <LogOut className="w-8 h-8 text-on-error-container" />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            {t('logout.title')}
          </h3>
          <p className="text-on-surface-variant text-body-md leading-relaxed">
            {userName ? (
              t('logout.confirmWithName', { name: userName })
            ) : (
              t('logout.confirm')
            )}
          </p>
          <p className="text-xs text-on-surface-variant/80 pt-1">
            {t('logout.note')}
          </p>
        </div>

        <div className="flex gap-3 w-full mt-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onCancel}
            disabled={loading}
          >
            {t('logout.cancel')}
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={onConfirm}
            loading={loading}
            leftIcon={LogOut}
          >
            {t('logout.button')}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default LogoutConfirmModal;
