/**
 * Button component wrapping Atlaskit Button
 * @packageDocumentation
 */

import AtlaskitButton, { type ButtonProps as AtlaskitButtonProps } from '@atlaskit/button';
import { cn } from '@jira-starter/utils';

/**
 * Button component props
 */
export interface ButtonProps extends Omit<AtlaskitButtonProps, 'appearance'> {
  /** Button appearance variant */
  variant?: 'primary' | 'default' | 'subtle' | 'link' | 'danger' | 'warning';
  /** Additional CSS classes */
  className?: string;
}

/**
 * Button component with Atlaskit styling
 *
 * @example
 * ```tsx
 * <Button variant="primary" onClick={() => console.log('Clicked')}>
 *   Click Me
 * </Button>
 * ```
 */
export function Button({ variant = 'default', className, ...props }: ButtonProps) {
  return (
    <AtlaskitButton
      appearance={variant as AtlaskitButtonProps['appearance']}
      className={cn(className)}
      {...props}
    />
  );
}
