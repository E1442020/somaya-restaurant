import { Modal } from './Modal';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  variant?: 'danger' | 'warning';
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, variant = 'danger' }: ConfirmDialogProps) {
  const { t } = useTranslation();

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button
            className={variant === 'danger' ? 'btn-danger' : 'btn-primary'}
            onClick={handleConfirm}
          >
            {t('common.confirm')}
          </button>
        </>
      }
    >
      <div className="flex gap-4 items-start">
        <div className={`p-2 rounded-lg ${variant === 'danger' ? 'bg-red-500/10' : 'bg-amber-500/10'}`}>
          <AlertTriangle size={20} className={variant === 'danger' ? 'text-red-400' : 'text-amber-400'} />
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{message}</p>
      </div>
    </Modal>
  );
}
