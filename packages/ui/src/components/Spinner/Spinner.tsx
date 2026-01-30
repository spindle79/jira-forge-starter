/**
 * Spinner component wrapping Atlaskit Spinner
 * @packageDocumentation
 */

import AtlaskitSpinner, { type SpinnerProps as AtlaskitSpinnerProps } from '@atlaskit/spinner';

/**
 * Spinner component props
 */
export interface SpinnerProps {
  /** Size of the spinner */
  size?: AtlaskitSpinnerProps['size'];
  /** Label for accessibility */
  label?: string;
}

/**
 * Loading spinner component
 *
 * @example
 * ```tsx
 * <Spinner size="large" label="Loading data..." />
 * ```
 */
export function Spinner({ size = 'medium', label = 'Loading...' }: SpinnerProps) {
  return <AtlaskitSpinner size={size} label={label} />;
}
