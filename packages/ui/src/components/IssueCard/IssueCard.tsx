/**
 * IssueCard component for displaying JIRA issues
 * @packageDocumentation
 */

import Lozenge from '@atlaskit/lozenge';
import Avatar from '@atlaskit/avatar';
import type { JiraIssue } from '@jira-starter/types';
import { cn } from '@jira-starter/utils';

/**
 * Props for IssueCard component
 */
export interface IssueCardProps {
  /** JIRA issue to display */
  issue: JiraIssue;
  /** Click handler */
  onClick?: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Maps JIRA status category to Atlaskit Lozenge appearance
 */
function getStatusAppearance(categoryKey: string): 'default' | 'inprogress' | 'success' {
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
 * Displays a JIRA issue card with key information
 *
 * @example
 * ```tsx
 * <IssueCard
 *   issue={issue}
 *   onClick={() => console.log('Issue clicked')}
 * />
 * ```
 */
export function IssueCard({ issue, onClick, className }: IssueCardProps) {
  const statusAppearance = getStatusAppearance(issue.fields.status.statusCategory.key);

  return (
    <div
      className={cn(
        'p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer bg-white',
        className
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-gray-600">{issue.key}</span>
          {issue.fields.issuetype.iconUrl && (
            <img
              src={issue.fields.issuetype.iconUrl}
              alt={issue.fields.issuetype.name}
              className="w-4 h-4"
            />
          )}
        </div>
        <Lozenge appearance={statusAppearance}>{issue.fields.status.name}</Lozenge>
      </div>

      <h3 className="text-base font-semibold mb-2 text-gray-900">{issue.fields.summary}</h3>

      <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
        <span>{issue.fields.issuetype.name}</span>
        {issue.fields.priority && (
          <>
            <span>•</span>
            <span>{issue.fields.priority.name}</span>
          </>
        )}
      </div>

      {issue.fields.assignee && (
        <div className="flex items-center gap-2">
          <Avatar
            size="small"
            src={issue.fields.assignee.avatarUrls?.['24x24']}
            name={issue.fields.assignee.displayName}
          />
          <span className="text-sm text-gray-700">{issue.fields.assignee.displayName}</span>
        </div>
      )}
    </div>
  );
}
