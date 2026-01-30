import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../src/components/StatusBadge/StatusBadge';
import type { JiraStatus } from '@jira-starter/types';

describe('StatusBadge', () => {
  it('should render status name', () => {
    const status: JiraStatus = {
      id: '1',
      name: 'Open',
      statusCategory: {
        key: 'new',
        name: 'New',
      },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('Open')).toBeInTheDocument();
  });

  it('should render with default appearance for new status', () => {
    const status: JiraStatus = {
      id: '1',
      name: 'To Do',
      statusCategory: {
        key: 'new',
        name: 'New',
      },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('To Do')).toBeInTheDocument();
  });

  it('should render with inprogress appearance for indeterminate status', () => {
    const status: JiraStatus = {
      id: '2',
      name: 'In Progress',
      statusCategory: {
        key: 'indeterminate',
        name: 'In Progress',
      },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('should render with success appearance for done status', () => {
    const status: JiraStatus = {
      id: '3',
      name: 'Done',
      statusCategory: {
        key: 'done',
        name: 'Done',
      },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('Done')).toBeInTheDocument();
  });
});
