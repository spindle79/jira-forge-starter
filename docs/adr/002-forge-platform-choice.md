# ADR 002: Forge Platform Choice

**Status**: Accepted

**Date**: 2026-01-30

**Deciders**: Development Team

## Context

We need to choose a platform for building JIRA Cloud applications. The platform must support:
- Integration with JIRA Cloud (issues, projects, users)
- Custom user interfaces
- Backend functions and data storage
- Secure authentication and authorization
- Scalable infrastructure
- Good developer experience

JIRA Cloud app development requires accessing JIRA REST APIs, displaying custom UI in JIRA pages, and storing app-specific data.

## Decision

**We will use Atlassian Forge as the application platform.**

Forge is Atlassian's official cloud app development platform providing:
- **Serverless backend functions** (resolvers, triggers, scheduled jobs)
- **Custom UI** support with React and Vite
- **Built-in storage** (key-value store)
- **Integrated authentication** (no OAuth flow needed)
- **Automatic API access** via JIRA REST API
- **Zero hosting** required (Forge manages infrastructure)

### Key Features

1. **Manifest-Driven Development**
   ```yaml
   modules:
     jira:issuePanel:
       - key: my-panel
         function: resolver
         resource: ui-resource
   ```

2. **Serverless Functions**
   ```typescript
   export async function resolver(req: { context: ForgeContext }) {
     // Backend logic with automatic JIRA API access
   }
   ```

3. **Custom UI with React**
   - Full React 19 support
   - Vite for fast builds
   - Atlassian Design System integration

4. **Built-in Storage**
   - Key-value store scoped to app
   - No database setup required
   - 5GB storage per installation

5. **CLI-Based Workflow**
   ```bash
   forge tunnel  # Development
   forge deploy  # Deployment
   forge logs    # Debugging
   ```

## Consequences

### Positive

1. **Zero Infrastructure Management**
   - No servers to provision or maintain
   - Automatic scaling handled by Forge
   - No DevOps overhead
   - Built-in security and compliance

2. **Built-in Authentication**
   - No OAuth flow implementation needed
   - Forge provides ForgeContext with user info
   - Secure by default
   - Automatic token management

3. **Official Support**
   - Official Atlassian platform
   - Long-term support guaranteed
   - Regular updates and improvements
   - Active community

4. **Simplified API Access**
   - Pre-authenticated JIRA API access
   - No need to manage API tokens
   - requestJira() function handles auth
   - Rate limiting handled automatically

5. **Development Workflow**
   - `forge tunnel` for instant testing
   - Hot reload during development
   - Easy deployment with `forge deploy`
   - Environment management built-in

6. **Cost Effective**
   - No hosting costs
   - No database costs
   - Free for development
   - Usage-based pricing for production

7. **Marketplace Distribution**
   - Direct integration with Atlassian Marketplace
   - Built-in licensing support
   - Easy app distribution
   - Automated updates for users

### Negative

1. **Platform Lock-in**
   - Code is Forge-specific
   - Cannot easily migrate to other platforms
   - Dependent on Atlassian's platform roadmap

2. **Limited Backend Flexibility**
   - Cannot use custom databases
   - Limited to JavaScript/TypeScript
   - No direct server access
   - Storage limited to 5GB per installation

3. **Cold Start Latency**
   - Serverless functions have cold start time
   - First request can be slower
   - Impacts user experience on initial load

4. **Storage Limitations**
   - Key-value store only (no SQL, no complex queries)
   - 5GB limit per installation
   - 100KB max value size
   - No transactions or ACID guarantees

5. **Debugging Challenges**
   - Limited debugging tools compared to local development
   - Must use `forge logs` for backend debugging
   - Cannot attach debugger to serverless functions
   - Error messages can be cryptic

6. **Custom UI Base Path Requirement**
   - Must set `base: './'` in Vite config
   - Easy to forget and breaks app
   - Not standard Vite configuration

### Mitigation

- **Abstraction layers** (forge-utils) minimize direct Forge API usage
- **Result pattern** provides consistent error handling
- **Comprehensive logging** aids debugging
- **Local testing** with mocked Forge APIs
- **Documentation** covers all Forge-specific patterns

## Alternatives Considered

### 1. Atlassian Connect (Deprecated)

**Description**: Previous generation platform using iframe-based apps.

**Pros**:
- Mature and stable
- Flexible hosting (self-hosted or cloud)
- Full control over infrastructure
- Any backend technology

**Cons**:
- ❌ **Deprecated** by Atlassian (sunset 2025)
- OAuth flow complexity
- Security token management
- Hosting and scaling overhead
- iframe limitations and security issues

**Verdict**: ❌ Rejected - Platform is deprecated

### 2. Direct JIRA REST API

**Description**: Build standalone app using JIRA REST API directly.

**Pros**:
- Complete flexibility
- No platform constraints
- Choose any technology stack
- Full control over UX

**Cons**:
- Manual OAuth 2.0 implementation
- Complex authentication flow
- API token management required
- No integration points in JIRA UI
- Must host and scale infrastructure
- Security responsibility
- No marketplace distribution

**Verdict**: ❌ Rejected - Too much overhead, no JIRA UI integration

### 3. Forge UI Kit

**Description**: Use Forge with UI Kit instead of Custom UI.

**Pros**:
- Simpler development model
- Declarative UI components
- No build step required
- Fast to prototype

**Cons**:
- ❌ Limited UI components (no full React ecosystem)
- ❌ No custom styling (Tailwind not supported)
- ❌ Cannot use external React libraries
- ❌ Limited to Forge UI Kit components
- ❌ Poor for complex UIs

**Verdict**: ❌ Rejected - Too limiting for production apps (but good for prototypes)

**Decision**: Use Custom UI for flexibility while still on Forge platform

### 4. Hybrid: Forge + External Backend

**Description**: Use Forge for UI integration, external backend for complex logic.

**Pros**:
- Leverage Forge for JIRA integration
- Use powerful backend (PostgreSQL, Redis, etc.)
- Complex queries and transactions
- More control

**Cons**:
- ❌ Significantly increased complexity
- ❌ Must manage external hosting
- ❌ Authentication complexity
- ❌ CORS and security challenges
- ❌ Two systems to maintain
- ❌ Higher costs

**Verdict**: ❌ Rejected - Unnecessary complexity for starter framework

## Implementation

### App Structure

```
apps/hello-world/
├── manifest.yml          # Forge manifest
├── src/
│   ├── index.ts         # Resolver exports
│   └── frontend/        # Custom UI (React + Vite)
└── static/              # Built frontend
```

### Manifest Example

```yaml
app:
  id: ari:cloud:ecosystem::app/your-app-id

modules:
  jira:issuePanel:
    - key: issue-panel
      function: panel-resolver
      resource: panel-ui

function:
  - key: panel-resolver
    handler: index.panelResolver

resources:
  - key: panel-ui
    path: static/panel

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

### Development Workflow

```bash
# Initial setup
forge register
forge install

# Development
forge tunnel

# Deployment
forge deploy --environment production
```

## Validation

### Success Criteria

- ✅ Apps deploy successfully to Forge
- ✅ Custom UI renders correctly in JIRA
- ✅ Backend functions execute reliably
- ✅ Storage operations work as expected
- ✅ `forge tunnel` provides good DX
- ✅ Apps meet performance requirements
- ✅ Debugging is manageable with logs

### Performance Metrics

- **Cold start**: < 2 seconds
- **Warm request**: < 500ms
- **UI load time**: < 1 second
- **Storage operations**: < 200ms

### Known Limitations

1. **Storage**: Use for configuration and small datasets only
2. **Compute**: Functions timeout after 25 seconds
3. **UI**: Must use `base: './'` in Vite config
4. **Debugging**: Primarily via logs and tunnel mode

## Migration Path

If Forge becomes unsuitable in the future:

1. **Abstraction layers** (`forge-utils`, `jira-api`) minimize Forge-specific code
2. **Business logic** in shared packages is platform-agnostic
3. **Frontend** is standard React (portable to any hosting)
4. **Could migrate to**:
   - Direct JIRA API with custom hosting
   - Alternative platform if Atlassian provides one
   - Standalone SaaS if needed

## References

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [Forge vs Connect](https://developer.atlassian.com/platform/forge/comparing-connect-and-forge/)
- [Custom UI Guide](https://developer.atlassian.com/platform/forge/custom-ui/)
- [Forge Storage](https://developer.atlassian.com/platform/forge/runtime-reference/storage-api/)

## Future Considerations

- Monitor Forge platform evolution
- Evaluate new Forge features (e.g., async events, webhooks)
- Consider Forge UI Kit for simple tools
- Watch for third-party Forge alternatives

## Revision History

- 2026-01-30: Initial decision - Accepted Forge as platform
