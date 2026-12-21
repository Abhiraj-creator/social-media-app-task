import * as Dialog from '@radix-ui/react-dialog';

export function Button({ variant = 'default', size = 'default', className = '', ...props }) {
  return <button className={`button button-${variant} button-${size} ${className}`} {...props} />;
}

export function Card({ className = '', ...props }) {
  return <section className={`card ${className}`} {...props} />;
}

export const DialogRoot = Dialog.Root;
export const DialogTrigger = Dialog.Trigger;
export const DialogPortal = Dialog.Portal;
export const DialogOverlay = props => <Dialog.Overlay className="dialog-overlay" {...props} />;
export const DialogContent = ({ className = '', ...props }) => <Dialog.Content className={`dialog-content ${className}`} {...props} />;
export const DialogTitle = props => <Dialog.Title className="dialog-title" {...props} />;
export const DialogDescription = props => <Dialog.Description className="dialog-description" {...props} />;
export const DialogClose = Dialog.Close;
