import { useState, useRef, useEffect, useCallback } from 'react';
import { useClickOutside } from '../hooks/useClickOutside';
import './Popover.css';

interface PopoverProps {
  trigger?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({ trigger, children, open: controlledOpen, onOpenChange }: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const popoverRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const setOpen = useCallback((val: boolean) => {
    if (onOpenChange) onOpenChange(val);
    else setInternalOpen(val);
  }, [onOpenChange]);

  useClickOutside(popoverRef, () => setOpen(false), isOpen);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setOpen]);

  // Focus trap: move focus into dialog when opened
  useEffect(() => {
    if (isOpen && contentRef.current) {
      const firstFocusable = contentRef.current.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }
  }, [isOpen]);

  return (
    <div className="popover-wrapper" ref={popoverRef}>
      {trigger && <div className="popover-trigger" onClick={() => setOpen(!isOpen)}>{trigger}</div>}
      {isOpen && (
        <div
          className="popover-content"
          ref={contentRef}
          role="dialog"
          aria-modal="true"
        >
          {children}
        </div>
      )}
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
