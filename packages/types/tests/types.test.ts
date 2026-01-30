import { describe, expect, it } from 'vitest';
import type {
  Result,
  ApiResponse,
  PaginatedResponse,
  ForgeContext,
  JiraIssue,
  JiraUser,
  JiraProject,
} from '../src';

describe('Common Types', () => {
  describe('Result type', () => {
    it('should create success result', () => {
      const result: Result<string> = { success: true, data: 'test' };
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('test');
      }
    });

    it('should create error result', () => {
      const result: Result<string> = { success: false, error: new Error('test error') };
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toBe('test error');
      }
    });
  });

  describe('ApiResponse type', () => {
    it('should create api response with data', () => {
      const response: ApiResponse<string> = {
        data: 'test',
        meta: {
          timestamp: new Date().toISOString(),
          requestId: '123',
        },
      };
      expect(response.data).toBe('test');
      expect(response.meta?.requestId).toBe('123');
    });

    it('should create api response without meta', () => {
      const response: ApiResponse<number> = {
        data: 42,
      };
      expect(response.data).toBe(42);
      expect(response.meta).toBeUndefined();
    });
  });

  describe('PaginatedResponse type', () => {
    it('should create paginated response', () => {
      const response: PaginatedResponse<string> = {
        items: ['a', 'b', 'c'],
        pagination: {
          page: 1,
          limit: 50,
          total: 100,
          totalPages: 2,
        },
      };
      expect(response.items).toHaveLength(3);
      expect(response.pagination.total).toBe(100);
    });
  });
});

describe('Forge Types', () => {
  describe('ForgeContext type', () => {
    it('should create forge context', () => {
      const context: ForgeContext = {
        accountId: 'test-account',
        cloudId: 'test-cloud',
        locale: 'en-US',
        timezone: 'UTC',
      };
      expect(context.accountId).toBe('test-account');
      expect(context.cloudId).toBe('test-cloud');
      expect(context.locale).toBe('en-US');
      expect(context.timezone).toBe('UTC');
    });

    it('should create forge context with install context', () => {
      const context: ForgeContext = {
        accountId: 'test-account',
        cloudId: 'test-cloud',
        locale: 'en-US',
        timezone: 'UTC',
        installContext: 'some-context',
      };
      expect(context.installContext).toBe('some-context');
    });
  });
});

describe('JIRA Types', () => {
  describe('JiraIssue type', () => {
    it('should create jira issue', () => {
      const issue: JiraIssue = {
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
          },
          reporter: {
            accountId: 'user1',
            displayName: 'Test User',
          },
          created: new Date().toISOString(),
          updated: new Date().toISOString(),
        },
      };
      expect(issue.key).toBe('PROJ-1');
      expect(issue.fields.summary).toBe('Test issue');
      expect(issue.fields.status.name).toBe('Open');
    });
  });

  describe('JiraUser type', () => {
    it('should create jira user', () => {
      const user: JiraUser = {
        accountId: '5b10a2844c20165700ede21g',
        displayName: 'John Doe',
        emailAddress: 'john@example.com',
        avatarUrls: {
          '48x48': 'https://example.com/avatar.png',
        },
      };
      expect(user.accountId).toBe('5b10a2844c20165700ede21g');
      expect(user.displayName).toBe('John Doe');
      expect(user.emailAddress).toBe('john@example.com');
    });
  });

  describe('JiraProject type', () => {
    it('should create jira project', () => {
      const project: JiraProject = {
        id: '10000',
        key: 'PROJ',
        name: 'My Project',
        lead: {
          accountId: 'user1',
          displayName: 'John Doe',
        },
      };
      expect(project.key).toBe('PROJ');
      expect(project.name).toBe('My Project');
      expect(project.lead.displayName).toBe('John Doe');
    });
  });
});
