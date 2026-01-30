/**
 * StatusBadge component for displaying JIRA issue status
 * @packageDocumentation
 */

import Lozenge from '@atlaskit/lozenge';
import type { JiraStatus } from '@jira-starter/types';

/**
 * Props for StatusBadge component
 */
export interface StatusBadgeProps {
  /** JIRA status object */
  status: JiraStatus;
}

/**
 * Maps JIRA status category to Atlaskit Lozenge appearance
 */
function getAppearance(categoryKey: string): 'default' | 'inprogress' | 'success' | 'removed' {
  switch (categoryKey) {
    case 'new':
    case 'undefined':
      return 'default';
    case 'indeterminate':
      return 'inprogress';
    case 'done':
      return 'success';
    default:
      return 'default';
  }
}

/**
 * Displays a JIRA issue status as a badge
 *
 * @example
 * ```tsx
 * <StatusBadge status={issue.fields.status} />
 * ```
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const appearance = getAppearance(status.statusCategory.key);

  return <Lozenge appearance={appearance}>{status.name}</Lozenge>;
}
