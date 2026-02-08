import { useState, useRef, useEffect } from 'react';
import '../styles/Popover.css';

interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({ trigger, children, open: controlledOpen, onOpenChange }: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const popoverRef = useRef<HTMLDivElement>(null);

  const setOpen = (val: boolean) => {
    if (onOpenChange) onOpenChange(val);
    else setInternalOpen(val);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  return (
    <div className="popover-wrapper" ref={popoverRef}>
      <div className="popover-trigger" onClick={() => setOpen(!isOpen)}>{trigger}</div>
      {isOpen && <div className="popover-content">{children}</div>}
    </div>
  );
}

interface ConfirmPopoverProps {
  trigger: React.ReactNode;
  message: string;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmPopover({
  trigger,
  message,
  onConfirm,
  confirmLabel = 'Yes',
  cancelLabel = 'Cancel',
}: ConfirmPopoverProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover trigger={trigger} open={open} onOpenChange={setOpen}>
      <div className="confirm-popover">
        <p>{message}</p>
        <div className="confirm-actions">
          <button
            className="confirm-btn confirm-yes"
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            {confirmLabel}
          </button>
          <button className="confirm-btn confirm-cancel" onClick={() => setOpen(false)}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </Popover>
  );
}
