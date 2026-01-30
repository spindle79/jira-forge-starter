/**
 * UserAvatar component for displaying JIRA user avatars
 * @packageDocumentation
 */

import Avatar from '@atlaskit/avatar';
import type { JiraUser } from '@jira-starter/types';

/**
 * Props for UserAvatar component
 */
export interface UserAvatarProps {
  /** JIRA user object */
  user: JiraUser;
  /** Avatar size */
  size?: 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge';
  /** Show display name next to avatar */
  showName?: boolean;
}

/**
 * Displays a JIRA user avatar
 *
 * @example
 * ```tsx
 * <UserAvatar user={issue.fields.assignee} size="medium" showName />
 * ```
 */
export function UserAvatar({ user, size = 'medium', showName = false }: UserAvatarProps) {
  const avatarUrl = size === 'xlarge' || size === 'xxlarge'
    ? user.avatarUrls?.['48x48']
    : size === 'large'
    ? user.avatarUrls?.['32x32']
    : size === 'medium'
    ? user.avatarUrls?.['24x24']
    : user.avatarUrls?.['16x16'];

  if (showName) {
    return (
      <div className="flex items-center gap-2">
        <Avatar src={avatarUrl} name={user.displayName} size={size} />
        <span className="text-sm">{user.displayName}</span>
      </div>
    );
  }

  return <Avatar src={avatarUrl} name={user.displayName} size={size} />;
}
