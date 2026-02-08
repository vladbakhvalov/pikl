import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../shared/components/ErrorBoundary';

// A component that throws on render
function ThrowingComponent({ message }: { message: string }): never {
  throw new Error(message);
}

// A component that renders normally
function SafeComponent() {
  return <div>All good</div>;
}

describe('ErrorBoundary', () => {
  // Suppress console.error from React's error boundary logging during tests
  const originalConsoleError = console.error;
  beforeEach(() => {
    console.error = vi.fn();
  });
  afterEach(() => {
    console.error = originalConsoleError;
  });

  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <SafeComponent />
      </ErrorBoundary>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('shows default fallback UI when child throws', () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent message="Test error" />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Test error')).toBeInTheDocument();
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('shows custom static fallback when provided', () => {
    render(
      <ErrorBoundary fallback={<div>Custom fallback</div>}>
        <ThrowingComponent message="oops" />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Custom fallback')).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('supports render-prop fallback with error and retry', () => {
    render(
      <ErrorBoundary
        fallback={(error, retry) => (
          <div>
            <span>Error: {error.message}</span>
            <button onClick={retry}>Retry</button>
          </div>
        )}
      >
        <ThrowingComponent message="render prop error" />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Error: render prop error')).toBeInTheDocument();
  });

  it('calls onError callback when an error is caught', () => {
    const onError = vi.fn();
    render(
      <ErrorBoundary onError={onError}>
        <ThrowingComponent message="callback test" />
      </ErrorBoundary>,
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(onError.mock.calls[0][0].message).toBe('callback test');
    // Second argument is ErrorInfo with componentStack
    expect(onError.mock.calls[0][1]).toHaveProperty('componentStack');
  });

  it('recovers when Try Again is clicked and child no longer throws', () => {
    let shouldThrow = true;

    function MaybeThrows() {
      if (shouldThrow) throw new Error('initial error');
      return <div>Recovered</div>;
    }

    render(
      <ErrorBoundary>
        <MaybeThrows />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    // Fix the component so it no longer throws
    shouldThrow = false;
    fireEvent.click(screen.getByText('Try Again'));

    expect(screen.getByText('Recovered')).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('does not affect rendering when no errors occur', () => {
    const { container } = render(
      <ErrorBoundary>
        <div data-testid="child">Content</div>
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
    // ErrorBoundary should not add extra DOM elements
    expect(container.querySelector('.error-boundary-fallback')).toBeNull();
  });
});
