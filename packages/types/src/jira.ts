/**
 * JIRA-specific types
 * @packageDocumentation
 */

/**
 * JIRA issue structure
 *
 * @example
 * ```ts
 * const issue: JiraIssue = {
 *   id: '10001',
 *   key: 'PROJ-123',
 *   fields: {
 *     summary: 'Fix login bug',
 *     status: { id: '3', name: 'In Progress', statusCategory: { key: 'indeterminate', name: 'In Progress' } },
 *     issuetype: { id: '1', name: 'Bug' },
 *     reporter: { accountId: 'user1', displayName: 'John Doe' },
 *     created: '2024-01-15T10:00:00.000Z',
 *     updated: '2024-01-15T14:30:00.000Z'
 *   }
 * };
 * ```
 */
export interface JiraIssue {
  /** Issue ID */
  id: string;
  /** Issue key (e.g., PROJ-123) */
  key: string;
  /** Self URL */
  self?: string;
  /** Issue fields */
  fields: JiraIssueFields;
}

/**
 * JIRA issue fields
 */
export interface JiraIssueFields {
  /** Issue summary/title */
  summary: string;
  /** Issue description */
  description?: string | JiraAdfDocument;
  /** Issue status */
  status: JiraStatus;
  /** Issue type */
  issuetype: JiraIssueType;
  /** Issue priority */
  priority?: JiraPriority;
  /** Assigned user */
  assignee?: JiraUser | null;
  /** Reporter user */
  reporter: JiraUser;
  /** Creation date (ISO 8601) */
  created: string;
  /** Last updated date (ISO 8601) */
  updated: string;
  /** Parent issue (for subtasks) */
  parent?: JiraIssue;
  /** Project */
  project?: JiraProject;
  /** Labels */
  labels?: string[];
  /** Components */
  components?: JiraComponent[];
  /** Fix versions */
  fixVersions?: JiraVersion[];
  /** Affects versions */
  versions?: JiraVersion[];
  /** Due date */
  duedate?: string | null;
  /** Story points */
  customfield_10016?: number | null;
}

/**
 * Atlassian Document Format (ADF) for rich text
 *
 * @example
 * ```ts
 * const doc: JiraAdfDocument = {
 *   version: 1,
 *   type: 'doc',
 *   content: [{
 *     type: 'paragraph',
 *     content: [{ type: 'text', text: 'Hello world' }]
 *   }]
 * };
 * ```
 */
export interface JiraAdfDocument {
  /** ADF version */
  version: number;
  /** Document type */
  type: 'doc';
  /** Document content */
  content: JiraAdfNode[];
}

/**
 * ADF node
 */
export interface JiraAdfNode {
  /** Node type */
  type: string;
  /** Node content */
  content?: JiraAdfNode[];
  /** Text content (for text nodes) */
  text?: string;
  /** Node attributes */
  attrs?: Record<string, unknown>;
  /** Node marks (formatting) */
  marks?: JiraAdfMark[];
}

/**
 * ADF mark (formatting)
 */
export interface JiraAdfMark {
  /** Mark type */
  type: string;
  /** Mark attributes */
  attrs?: Record<string, unknown>;
}

/**
 * JIRA status
 *
 * @example
 * ```ts
 * const status: JiraStatus = {
 *   id: '3',
 *   name: 'In Progress',
 *   statusCategory: {
 *     key: 'indeterminate',
 *     name: 'In Progress',
 *     colorName: 'yellow'
 *   }
 * };
 * ```
 */
export interface JiraStatus {
  /** Status ID */
  id: string;
  /** Status name */
  name: string;
  /** Self URL */
  self?: string;
  /** Status description */
  description?: string;
  /** Icon URL */
  iconUrl?: string;
  /** Status category */
  statusCategory: JiraStatusCategory;
}

/**
 * JIRA status category
 */
export interface JiraStatusCategory {
  /** Category key (new, indeterminate, done) */
  key: string;
  /** Category name */
  name: string;
  /** Color name */
  colorName?: string;
}

/**
 * JIRA issue type
 *
 * @example
 * ```ts
 * const issueType: JiraIssueType = {
 *   id: '1',
 *   name: 'Bug',
 *   iconUrl: 'https://example.com/bug.png',
 *   subtask: false
 * };
 * ```
 */
export interface JiraIssueType {
  /** Issue type ID */
  id: string;
  /** Issue type name */
  name: string;
  /** Self URL */
  self?: string;
  /** Icon URL */
  iconUrl?: string;
  /** Description */
  description?: string;
  /** Whether this is a subtask type */
  subtask?: boolean;
}

/**
 * JIRA priority
 *
 * @example
 * ```ts
 * const priority: JiraPriority = {
 *   id: '1',
 *   name: 'Highest',
 *   iconUrl: 'https://example.com/highest.png'
 * };
 * ```
 */
export interface JiraPriority {
  /** Priority ID */
  id: string;
  /** Priority name */
  name: string;
  /** Self URL */
  self?: string;
  /** Icon URL */
  iconUrl?: string;
  /** Description */
  description?: string;
}

/**
 * JIRA user
 *
 * @example
 * ```ts
 * const user: JiraUser = {
 *   accountId: '5b10a2844c20165700ede21g',
 *   displayName: 'John Doe',
 *   emailAddress: 'john@example.com',
 *   avatarUrls: {
 *     '48x48': 'https://example.com/avatar.png'
 *   }
 * };
 * ```
 */
export interface JiraUser {
  /** Account ID (unique identifier) */
  accountId: string;
  /** Display name */
  displayName: string;
  /** Self URL */
  self?: string;
  /** Email address */
  emailAddress?: string;
  /** Avatar URLs */
  avatarUrls?: {
    /** 16x16 avatar */
    '16x16'?: string;
    /** 24x24 avatar */
    '24x24'?: string;
    /** 32x32 avatar */
    '32x32'?: string;
    /** 48x48 avatar */
    '48x48'?: string;
  };
  /** Active status */
  active?: boolean;
  /** Time zone */
  timeZone?: string;
  /** Account type */
  accountType?: string;
}

/**
 * JIRA project
 *
 * @example
 * ```ts
 * const project: JiraProject = {
 *   id: '10000',
 *   key: 'PROJ',
 *   name: 'My Project',
 *   lead: { accountId: 'user1', displayName: 'John Doe' }
 * };
 * ```
 */
export interface JiraProject {
  /** Project ID */
  id: string;
  /** Project key */
  key: string;
  /** Project name */
  name: string;
  /** Self URL */
  self?: string;
  /** Project description */
  description?: string;
  /** Project lead */
  lead: JiraUser;
  /** Avatar URLs */
  avatarUrls?: {
    /** 16x16 avatar */
    '16x16'?: string;
    /** 24x24 avatar */
    '24x24'?: string;
    /** 32x32 avatar */
    '32x32'?: string;
    /** 48x48 avatar */
    '48x48'?: string;
  };
  /** Project type key */
  projectTypeKey?: string;
  /** Is simplified */
  simplified?: boolean;
  /** Project style */
  style?: string;
}

/**
 * JIRA component
 *
 * @example
 * ```ts
 * const component: JiraComponent = {
 *   id: '10050',
 *   name: 'Backend'
 * };
 * ```
 */
export interface JiraComponent {
  /** Component ID */
  id: string;
  /** Component name */
  name: string;
  /** Self URL */
  self?: string;
  /** Description */
  description?: string;
  /** Lead */
  lead?: JiraUser;
}

/**
 * JIRA version
 *
 * @example
 * ```ts
 * const version: JiraVersion = {
 *   id: '10100',
 *   name: 'v1.0.0',
 *   released: false
 * };
 * ```
 */
export interface JiraVersion {
  /** Version ID */
  id: string;
  /** Version name */
  name: string;
  /** Self URL */
  self?: string;
  /** Description */
  description?: string;
  /** Archived status */
  archived?: boolean;
  /** Released status */
  released?: boolean;
  /** Release date */
  releaseDate?: string;
}

/**
 * JIRA search results
 *
 * @example
 * ```ts
 * const results: JiraSearchResults = {
 *   startAt: 0,
 *   maxResults: 50,
 *   total: 100,
 *   issues: [issue1, issue2]
 * };
 * ```
 */
export interface JiraSearchResults {
  /** Start index */
  startAt: number;
  /** Maximum results per page */
  maxResults: number;
  /** Total number of results */
  total: number;
  /** Array of issues */
  issues: JiraIssue[];
}

/**
 * JIRA comment
 *
 * @example
 * ```ts
 * const comment: JiraComment = {
 *   id: '10200',
 *   author: { accountId: 'user1', displayName: 'John Doe' },
 *   body: 'This is a comment',
 *   created: '2024-01-15T10:00:00.000Z',
 *   updated: '2024-01-15T10:00:00.000Z'
 * };
 * ```
 */
export interface JiraComment {
  /** Comment ID */
  id: string;
  /** Self URL */
  self?: string;
  /** Comment author */
  author: JiraUser;
  /** Comment body (text or ADF) */
  body: string | JiraAdfDocument;
  /** Creation date */
  created: string;
  /** Last updated date */
  updated: string;
  /** Update author */
  updateAuthor?: JiraUser;
}
