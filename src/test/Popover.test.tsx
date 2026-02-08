import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Popover, ConfirmPopover } from '../shared/components/Popover';

describe('Popover', () => {
  it('renders the trigger element', () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Content</div>
      </Popover>
    );
    expect(screen.getByText('Open')).toBeInTheDocument();
  });

  it('does not show content initially', () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Popover Content</div>
      </Popover>
    );
    expect(screen.queryByText('Popover Content')).not.toBeInTheDocument();
  });

  it('shows content when trigger is clicked', () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Popover Content</div>
      </Popover>
    );

    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Popover Content')).toBeInTheDocument();
  });

  it('hides content on second click (toggle)', () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Popover Content</div>
      </Popover>
    );

    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Popover Content')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Open'));
    expect(screen.queryByText('Popover Content')).not.toBeInTheDocument();
  });

  it('supports controlled open state', () => {
    const { rerender } = render(
      <Popover trigger={<button>Open</button>} open={true}>
        <div>Controlled Content</div>
      </Popover>
    );
    expect(screen.getByText('Controlled Content')).toBeInTheDocument();

    rerender(
      <Popover trigger={<button>Open</button>} open={false}>
        <div>Controlled Content</div>
      </Popover>
    );
    expect(screen.queryByText('Controlled Content')).not.toBeInTheDocument();
  });

  it('calls onOpenChange when trigger is clicked', () => {
    const onOpenChange = vi.fn();
    render(
      <Popover trigger={<button>Open</button>} onOpenChange={onOpenChange}>
        <div>Content</div>
      </Popover>
    );

    fireEvent.click(screen.getByText('Open'));
    expect(onOpenChange).toHaveBeenCalled();
  });
});

describe('ConfirmPopover', () => {
  it('renders the trigger', () => {
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Are you sure?"
        onConfirm={vi.fn()}
      />
    );
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('shows confirmation message when trigger is clicked', () => {
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Are you sure you want to delete?"
        onConfirm={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByText('Are you sure you want to delete?')).toBeInTheDocument();
  });

  it('shows confirm and cancel buttons with default labels', () => {
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Sure?"
        onConfirm={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('supports custom confirm and cancel labels', () => {
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Sure?"
        onConfirm={vi.fn()}
        confirmLabel="Remove"
        cancelLabel="Nope"
      />
    );

    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByText('Remove')).toBeInTheDocument();
    expect(screen.getByText('Nope')).toBeInTheDocument();
  });

  it('calls onConfirm and closes when confirm button is clicked', () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Sure?"
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByText('Delete'));
    fireEvent.click(screen.getByText('Yes'));

    expect(onConfirm).toHaveBeenCalledOnce();
    // Should close after confirming
    expect(screen.queryByText('Sure?')).not.toBeInTheDocument();
  });

  it('closes without calling onConfirm when cancel is clicked', () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Sure?"
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByText('Delete'));
    fireEvent.click(screen.getByText('Cancel'));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByText('Sure?')).not.toBeInTheDocument();
  });
});
