import Modal, { ModalBody, ModalFooter } from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
  isOpen, onClose, onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} size="sm">
    <ModalBody>
      <div className="flex gap-4">
        <div className="shrink-0 w-10 h-10 rounded-full bg-brand-raspberryLight flex items-center justify-center">
          <AlertTriangle size={18} className="text-brand-raspberry" />
        </div>
        <div>
          <h3 className="font-semibold text-brand-slate mb-1">{title}</h3>
          <p className="text-sm text-brand-muted">{message}</p>
        </div>
      </div>
    </ModalBody>
    <ModalFooter>
      <Button variant="secondary" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
      <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
    </ModalFooter>
  </Modal>
);

export default ConfirmDialog;
