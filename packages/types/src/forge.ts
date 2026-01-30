/**
 * Atlassian Forge-specific types
 * @packageDocumentation
 */

/**
 * Forge context provided to all resolvers
 *
 * @example
 * ```ts
 * export async function resolver(req: { context: ForgeContext }) {
 *   const { accountId, cloudId } = req.context;
 *   console.log(`User ${accountId} on ${cloudId}`);
 * }
 * ```
 */
export interface ForgeContext {
  /** Account ID of the current user */
  accountId: string;
  /** Cloud ID of the Atlassian site */
  cloudId: string;
  /** Locale of the current user */
  locale: string;
  /** Timezone of the current user */
  timezone: string;
  /** Installation context */
  installContext?: string;
}

/**
 * Forge storage key-value structure
 *
 * @example
 * ```ts
 * const entity: ForgeStorageEntity = {
 *   key: 'user:settings',
 *   value: { theme: 'dark', notifications: true }
 * };
 * ```
 */
export interface ForgeStorageEntity {
  /** Storage key */
  key: string;
  /** Stored value (must be JSON-serializable) */
  value: unknown;
}

/**
 * Forge permission scopes
 *
 * @example
 * ```ts
 * const permissions: ForgePermission[] = [
 *   'read:jira-work',
 *   'write:jira-work',
 *   'storage:app'
 * ];
 * ```
 */
export type ForgePermission =
  | 'read:jira-work'
  | 'write:jira-work'
  | 'read:jira-user'
  | 'storage:app'
  | 'manage:jira-configuration'
  | 'manage:jira-project'
  | 'read:jira-expressions:admin';

/**
 * Forge module types
 *
 * @example
 * ```ts
 * const moduleType: ForgeModuleType = 'jira:issuePanel';
 * ```
 */
export type ForgeModuleType =
  | 'jira:issuePanel'
  | 'jira:globalPage'
  | 'jira:projectPage'
  | 'jira:issueContext'
  | 'jira:customFieldType'
  | 'jira:issueGlance'
  | 'function';

/**
 * Forge manifest structure
 *
 * @example
 * ```ts
 * const manifest: ForgeManifest = {
 *   modules: {
 *     'jira:issuePanel': [{
 *       key: 'my-panel',
 *       function: 'resolver',
 *       resource: 'main'
 *     }]
 *   },
 *   permissions: {
 *     scopes: ['read:jira-work', 'storage:app']
 *   },
 *   app: {
 *     id: 'ari:cloud:ecosystem::app/my-app-id',
 *     name: 'My App'
 *   }
 * };
 * ```
 */
export interface ForgeManifest {
  /** Modules defined in the app */
  modules: Record<string, ForgeModule[]>;
  /** Permissions required by the app */
  permissions: {
    /** Permission scopes */
    scopes: ForgePermission[];
  };
  /** App metadata */
  app: {
    /** App ID */
    id: string;
    /** App name */
    name: string;
  };
  /** Resources (for Custom UI) */
  resources?: ForgeResource[];
  /** Function definitions */
  function?: FunctionDefinition[];
}

/**
 * Forge module definition
 *
 * @example
 * ```ts
 * const module: ForgeModule = {
 *   key: 'hello-panel',
 *   title: 'Hello World',
 *   function: 'panel-resolver',
 *   resource: 'panel-ui'
 * };
 * ```
 */
export interface ForgeModule {
  /** Module key (unique identifier) */
  key: string;
  /** Module title (displayed in UI) */
  title: string;
  /** Function resolver key */
  function?: string;
  /** Resource key for Custom UI */
  resource?: string;
  /** Render condition */
  render?: string;
  /** Icon URL */
  icon?: string;
}

/**
 * Forge resource definition (for Custom UI)
 *
 * @example
 * ```ts
 * const resource: ForgeResource = {
 *   key: 'main-ui',
 *   path: 'static/main'
 * };
 * ```
 */
export interface ForgeResource {
  /** Resource key */
  key: string;
  /** Path to static files */
  path: string;
}

/**
 * Forge function definition
 *
 * @example
 * ```ts
 * const func: FunctionDefinition = {
 *   key: 'my-resolver',
 *   handler: 'index.myResolver'
 * };
 * ```
 */
export interface FunctionDefinition {
  /** Function key */
  key: string;
  /** Handler path (e.g., 'index.handler') */
  handler: string;
}
