import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Modal from './Modal';
import Button from './Button';

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmlabel,
  cancelLabel,
  variant = 'danger',
  loading = false,
}) => {
  const { t } = useTranslation();
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} size="sm">
      <div className="flex flex-col items-center text-center gap-4">
        <div
          className={
            variant === 'danger'
              ? 'w-14 h-14 rounded-full bg-error-container flex items-center justify-center'
              : 'w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center'
          }
        >
          <AlertTriangle
            className={
              variant === 'danger'
                ? 'w-7 h-7 text-on-error-container'
                : 'w-7 h-7 text-primary'
            }
          />
        </div>
        <h3 className="font-headline-sm text-headline-sm text-on-surface">
          {title ?? t('ui.confirmDialog.title')}
        </h3>
        <p className="text-on-surface-variant text-body-md">
          {message ?? t('ui.confirmDialog.message')}
        </p>
        <div className="flex gap-3 w-full mt-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel ?? t('ui.confirmDialog.cancel')}
          </Button>
          <Button
            variant={variant}
            className="flex-1"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmlabel ?? t('ui.confirmDialog.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
