import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UserAvatar } from '../src/components/UserAvatar/UserAvatar';
import type { JiraUser } from '@jira-starter/types';

const mockUser: JiraUser = {
  accountId: 'user1',
  displayName: 'John Doe',
  avatarUrls: {
    '16x16': 'https://example.com/16.png',
    '24x24': 'https://example.com/24.png',
    '32x32': 'https://example.com/32.png',
    '48x48': 'https://example.com/48.png',
  },
};

describe('UserAvatar', () => {
  it('should render avatar with display name', () => {
    render(<UserAvatar user={mockUser} />);

    expect(screen.getByRole('img', { name: 'John Doe' })).toBeInTheDocument();
  });

  it('should render avatar with name when showName is true', () => {
    render(<UserAvatar user={mockUser} showName />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'John Doe' })).toBeInTheDocument();
  });

  it('should render with small size', () => {
    render(<UserAvatar user={mockUser} size="small" />);

    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('should render with large size', () => {
    render(<UserAvatar user={mockUser} size="large" />);

    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('should render with xlarge size', () => {
    render(<UserAvatar user={mockUser} size="xlarge" />);

    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('should handle user without avatar URLs', () => {
    const userWithoutAvatar: JiraUser = {
      accountId: 'user2',
      displayName: 'Jane Doe',
    };

    render(<UserAvatar user={userWithoutAvatar} />);

    expect(screen.getByRole('img', { name: 'Jane Doe' })).toBeInTheDocument();
  });
});
