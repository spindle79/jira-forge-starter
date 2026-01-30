import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Spinner } from '../src/components/Spinner/Spinner';

describe('Spinner', () => {
  it('should render with default label', () => {
    render(<Spinner />);
    expect(screen.getByLabelText('Loading...')).toBeInTheDocument();
  });

  it('should render with custom label', () => {
    render(<Spinner label="Loading data..." />);
    expect(screen.getByLabelText('Loading data...')).toBeInTheDocument();
  });

  it('should render with small size', () => {
    render(<Spinner size="small" />);
    expect(screen.getByLabelText('Loading...')).toBeInTheDocument();
  });

  it('should render with large size', () => {
    render(<Spinner size="large" />);
    expect(screen.getByLabelText('Loading...')).toBeInTheDocument();
  });
});
