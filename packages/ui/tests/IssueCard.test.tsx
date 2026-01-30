import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IssueCard } from '../src/components/IssueCard/IssueCard';
import type { JiraIssue } from '@jira-starter/types';

const mockIssue: JiraIssue = {
  id: '10001',
  key: 'PROJ-1',
  fields: {
    summary: 'Test issue',
    status: {
      id: '1',
      name: 'Open',
      statusCategory: {
        key: 'new',
        name: 'New',
      },
    },
    issuetype: {
      id: '1',
      name: 'Task',
      iconUrl: 'https://example.com/task.png',
    },
    reporter: {
      accountId: 'user1',
      displayName: 'Test User',
    },
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  },
};

describe('IssueCard', () => {
  it('should render issue key and summary', () => {
    render(<IssueCard issue={mockIssue} />);

    expect(screen.getByText('PROJ-1')).toBeInTheDocument();
    expect(screen.getByText('Test issue')).toBeInTheDocument();
  });

  it('should render status', () => {
    render(<IssueCard issue={mockIssue} />);

    expect(screen.getByText('Open')).toBeInTheDocument();
  });

  it('should render issue type', () => {
    render(<IssueCard issue={mockIssue} />);

    expect(screen.getByText('Task')).toBeInTheDocument();
  });

  it('should call onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should call onClick when Enter key is pressed', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    const card = screen.getByRole('button');
    card.focus();
    await user.keyboard('{Enter}');

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should call onClick when Space key is pressed', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    const card = screen.getByRole('button');
    card.focus();
    await user.keyboard(' ');

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should render assignee when present', () => {
    const issueWithAssignee: JiraIssue = {
      ...mockIssue,
      fields: {
        ...mockIssue.fields,
        assignee: {
          accountId: 'user2',
          displayName: 'John Doe',
          avatarUrls: {
            '24x24': 'https://example.com/avatar.png',
          },
        },
      },
    };

    render(<IssueCard issue={issueWithAssignee} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should render priority when present', () => {
    const issueWithPriority: JiraIssue = {
      ...mockIssue,
      fields: {
        ...mockIssue.fields,
        priority: {
          id: '1',
          name: 'High',
        },
      },
    };

    render(<IssueCard issue={issueWithPriority} />);

    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    render(<IssueCard issue={mockIssue} className="custom-class" />);

    const card = screen.getByRole('button');
    expect(card.className).toContain('custom-class');
  });
});
