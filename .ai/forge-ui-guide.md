# Forge UI Quick Reference Guide

Complete guide to building Jira apps with Forge UI - the recommended, simpler approach for most Forge apps.

## What is Forge UI?

Forge UI is a declarative UI framework for Forge apps that:
- Uses React-like components from `@forge/ui`
- Requires no build process (no Vite, no webpack)
- Renders server-side on Atlassian's infrastructure
- Provides built-in components for common UI patterns

## When to Use Forge UI

✅ **Use Forge UI when**:
- Building standard JIRA panels, pages, or forms
- UI needs can be met with built-in components
- You want fast development with minimal setup
- You prefer simplicity over total design control

❌ **Use Custom UI instead when**:
- Need pixel-perfect custom designs
- Want to use React component libraries (Material-UI, etc.)
- Need complex visualizations or custom CSS frameworks
- Have existing React components to integrate

## Basic Setup

### 1. Project Structure

```
my-app/
├── manifest.yml
├── package.json
└── src/
    └── index.tsx
```

That's it! No frontend directories, no build output.

### 2. Manifest Configuration

```yaml
app:
  id: ari:cloud:ecosystem::app/[app-id]

modules:
  jira:issuePanel:
    - key: my-panel
      function: main
      title: My Panel
      icon: https://developer.atlassian.com/platform/forge/images/icons/issue-panel-icon.svg

function:
  - key: main
    handler: index.run

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

### 3. Package.json

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
  "main": "src/index.tsx",
  "dependencies": {
    "@forge/ui": "^1.0.0"
  },
  "devDependencies": {
    "@forge/cli": "^10.0.0",
    "typescript": "^5.7.3"
  }
}
```

### 4. Basic App Code

```tsx
import ForgeUI, { render, IssuePanel, Text } from '@forge/ui';

const App = () => {
  return <Text>Hello from Forge UI!</Text>;
};

export const run = render(<IssuePanel><App /></IssuePanel>);
```

## Core Components

### Layout Components

```tsx
import ForgeUI, { Fragment, Box, Stack, Inline } from '@forge/ui';

// Fragment - group elements without wrapper
<Fragment>
  <Text>First</Text>
  <Text>Second</Text>
</Fragment>

// Stack - vertical layout with spacing
<Stack space="medium">
  <Text>Item 1</Text>
  <Text>Item 2</Text>
</Stack>

// Inline - horizontal layout
<Inline space="small">
  <Text>Left</Text>
  <Text>Right</Text>
</Inline>
```

### Text Components

```tsx
import ForgeUI, { Text, Strong, Em, Code, Heading } from '@forge/ui';

<Text>Normal text</Text>
<Text><Strong>Bold text</Strong></Text>
<Text><Em>Italic text</Em></Text>
<Code text="const x = 1;" />
<Heading size="large">Page Title</Heading>
```

### Form Components

```tsx
import ForgeUI, {
  Form,
  TextField,
  TextArea,
  Select,
  Option,
  DatePicker,
  Checkbox,
  CheckboxGroup,
  RadioGroup,
  Radio,
  Button
} from '@forge/ui';

const MyForm = () => {
  const onSubmit = (data) => {
    console.log('Form submitted:', data);
  };

  return (
    <Form onSubmit={onSubmit}>
      <TextField name="username" label="Username" />
      <TextArea name="description" label="Description" />

      <Select name="category" label="Category">
        <Option label="Option A" value="a" />
        <Option label="Option B" value="b" />
      </Select>

      <DatePicker name="dueDate" label="Due Date" />

      <Checkbox name="agree" label="I agree" />

      <CheckboxGroup name="features" label="Features">
        <Checkbox label="Feature 1" value="f1" />
        <Checkbox label="Feature 2" value="f2" />
      </CheckboxGroup>

      <RadioGroup name="priority" label="Priority">
        <Radio label="High" value="high" />
        <Radio label="Low" value="low" />
      </RadioGroup>
    </Form>
  );
};
```

### Interactive Components

```tsx
import ForgeUI, { Button, ButtonSet, ModalDialog, useState } from '@forge/ui';

const InteractiveApp = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Fragment>
      <Button text="Click me" onClick={() => setIsOpen(true)} />

      <ButtonSet>
        <Button text="Save" appearance="primary" />
        <Button text="Cancel" />
      </ButtonSet>

      {isOpen && (
        <ModalDialog header="Confirm" onClose={() => setIsOpen(false)}>
          <Text>Are you sure?</Text>
        </ModalDialog>
      )}
    </Fragment>
  );
};
```

### Data Display Components

```tsx
import ForgeUI, { Table, Head, Row, Cell, Tag, StatusLozenge, Avatar } from '@forge/ui';

const DataDisplay = () => {
  return (
    <Fragment>
      <Table>
        <Head>
          <Cell><Text>Name</Text></Cell>
          <Cell><Text>Status</Text></Cell>
        </Head>
        <Row>
          <Cell><Text>Task 1</Text></Cell>
          <Cell><StatusLozenge text="Done" appearance="success" /></Cell>
        </Row>
      </Table>

      <Tag text="Important" color="red" />
      <Avatar accountId="123456:..." />
    </Fragment>
  );
};
```

## State Management

### useState Hook

```tsx
import ForgeUI, { useState, Button, Text } from '@forge/ui';

const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <Fragment>
      <Text>Count: {count}</Text>
      <Button text="Increment" onClick={() => setCount(count + 1)} />
      <Button text="Reset" onClick={() => setCount(0)} />
    </Fragment>
  );
};
```

### Multiple State Variables

```tsx
const MultiState = () => {
  const [name, setName] = useState('');
  const [age, setAge] = useState(0);
  const [isActive, setIsActive] = useState(false);

  return (
    <Form onSubmit={(data) => {
      setName(data.name);
      setAge(data.age);
      setIsActive(data.active);
    }}>
      <TextField name="name" label="Name" defaultValue={name} />
      <TextField name="age" label="Age" type="number" defaultValue={age} />
      <Checkbox name="active" label="Active" defaultChecked={isActive} />
    </Form>
  );
};
```

## Data Fetching

### Using Jira API

```tsx
import ForgeUI, { render, IssuePanel, Text, useState, useEffect } from '@forge/ui';
import api, { route } from '@forge/api';

const IssueInfo = () => {
  const [issue, setIssue] = useState(null);
  const context = useProductContext();

  useEffect(() => {
    const fetchIssue = async () => {
      const issueKey = context.platformContext.issueKey;
      const response = await api.asUser().requestJira(
        route`/rest/api/3/issue/${issueKey}`
      );
      const data = await response.json();
      setIssue(data);
    };

    fetchIssue();
  }, []);

  if (!issue) {
    return <Text>Loading...</Text>;
  }

  return (
    <Fragment>
      <Text><Strong>Summary:</Strong> {issue.fields.summary}</Text>
      <Text><Strong>Status:</Strong> {issue.fields.status.name}</Text>
    </Fragment>
  );
};

export const run = render(<IssuePanel><IssueInfo /></IssuePanel>);
```

### Using Storage API

```tsx
import ForgeUI, { render, useState, useEffect, Button, Text } from '@forge/ui';
import { storage } from '@forge/api';

const StorageExample = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // Load from storage on mount
    const loadCount = async () => {
      const stored = await storage.get('count');
      if (stored) setCount(stored);
    };
    loadCount();
  }, []);

  const increment = async () => {
    const newCount = count + 1;
    await storage.set('count', newCount);
    setCount(newCount);
  };

  return (
    <Fragment>
      <Text>Persistent count: {count}</Text>
      <Button text="Increment" onClick={increment} />
    </Fragment>
  );
};
```

## Context Hooks

### useProductContext

```tsx
import ForgeUI, { useProductContext } from '@forge/ui';

const ContextInfo = () => {
  const context = useProductContext();

  return (
    <Fragment>
      <Text>Issue Key: {context.platformContext.issueKey}</Text>
      <Text>Project Key: {context.platformContext.projectKey}</Text>
      <Text>Account ID: {context.accountId}</Text>
    </Fragment>
  );
};
```

## Module Types

### Issue Panel

```tsx
import ForgeUI, { render, IssuePanel } from '@forge/ui';

export const run = render(
  <IssuePanel>
    <Text>Appears in issue sidebar</Text>
  </IssuePanel>
);
```

### Global Page

```tsx
import ForgeUI, { render, GlobalPage } from '@forge/ui';

export const run = render(
  <GlobalPage>
    <Text>Standalone page in Jira navigation</Text>
  </GlobalPage>
);
```

### Project Page

```tsx
import ForgeUI, { render, ProjectPage } from '@forge/ui';

export const run = render(
  <ProjectPage>
    <Text>Appears in project sidebar</Text>
  </ProjectPage>
);
```

### Admin Page

```tsx
import ForgeUI, { render, AdminPage } from '@forge/ui';

export const run = render(
  <AdminPage>
    <Text>App configuration page</Text>
  </AdminPage>
);
```

## Development Workflow

### 1. Initial Setup

```bash
cd apps/my-app
forge register  # Only needed once
forge deploy    # Deploy to Forge
forge install --site YOUR-SITE.atlassian.net
```

### 2. Development with Tunnel

```bash
forge tunnel
```

Keep tunnel running. Changes to `src/index.tsx` take effect immediately - just refresh Jira.

### 3. Debugging

```bash
forge logs --tail
```

Use `console.log()` in your code to debug.

### 4. Production Deployment

```bash
forge deploy --environment production
forge install --site YOUR-SITE.atlassian.net --environment production
```

## Best Practices

### 1. Component Organization

```tsx
// Break down into smaller components
const Header = () => <Heading size="large">My App</Heading>;

const Stats = ({ count }) => (
  <Fragment>
    <Text>Count: {count}</Text>
    <StatusLozenge text="Active" appearance="success" />
  </Fragment>
);

const App = () => {
  const [count, setCount] = useState(0);

  return (
    <Fragment>
      <Header />
      <Stats count={count} />
      <Button text="Increment" onClick={() => setCount(count + 1)} />
    </Fragment>
  );
};
```

### 2. Error Handling

```tsx
const DataFetcher = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.asUser().requestJira(route`/rest/api/3/myself`);
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text>Error: {error}</Text>;
  if (!data) return <Text>No data</Text>;

  return <Text>Welcome, {data.displayName}!</Text>;
};
```

### 3. Form Validation

```tsx
const ValidatedForm = () => {
  const [error, setError] = useState(null);

  const onSubmit = (data) => {
    if (!data.email.includes('@')) {
      setError('Invalid email address');
      return;
    }
    setError(null);
    // Process form
  };

  return (
    <Fragment>
      {error && <Text color="red">{error}</Text>}
      <Form onSubmit={onSubmit}>
        <TextField name="email" label="Email" isRequired />
      </Form>
    </Fragment>
  );
};
```

## Common Patterns

### Dropdown Selection with Dynamic Content

```tsx
const LetterPicker = () => {
  const [selected, setSelected] = useState('');

  return (
    <Fragment>
      <Select
        label="Choose a letter"
        onChanged={(value) => setSelected(value)}
        placeholder="Select..."
      >
        <Option label="a" value="a" />
        <Option label="b" value="b" />
        <Option label="c" value="c" />
      </Select>

      {selected && (
        <Text>Thank you for selecting the letter '{selected}'.</Text>
      )}
    </Fragment>
  );
};
```

### Conditional Rendering

```tsx
const ConditionalContent = () => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Fragment>
      <Button
        text={showDetails ? 'Hide Details' : 'Show Details'}
        onClick={() => setShowDetails(!showDetails)}
      />

      {showDetails && (
        <Fragment>
          <Text>Here are the details...</Text>
          <Text>More information</Text>
        </Fragment>
      )}
    </Fragment>
  );
};
```

### List Rendering

```tsx
const TaskList = () => {
  const tasks = [
    { id: 1, title: 'Task 1', done: true },
    { id: 2, title: 'Task 2', done: false },
    { id: 3, title: 'Task 3', done: false },
  ];

  return (
    <Table>
      <Head>
        <Cell><Text>Task</Text></Cell>
        <Cell><Text>Status</Text></Cell>
      </Head>
      {tasks.map(task => (
        <Row key={task.id}>
          <Cell><Text>{task.title}</Text></Cell>
          <Cell>
            <StatusLozenge
              text={task.done ? 'Done' : 'Pending'}
              appearance={task.done ? 'success' : 'default'}
            />
          </Cell>
        </Row>
      ))}
    </Table>
  );
};
```

## Limitations

Forge UI has some limitations compared to Custom UI:

- ❌ Cannot use arbitrary React components or NPM packages
- ❌ Limited styling options (no custom CSS)
- ❌ Cannot use CSS frameworks like Tailwind
- ❌ Server-side rendering means slight latency on interactions
- ❌ Component library is limited to what Forge provides

If you hit these limitations, consider migrating to Custom UI.

## Resources

- [Official Forge UI Documentation](https://developer.atlassian.com/platform/forge/ui-components/)
- [Forge UI Component Reference](https://developer.atlassian.com/platform/forge/ui-components-reference/)
- [Forge UI Examples](https://developer.atlassian.com/platform/forge/example-apps-ui-kit/)
- [Forge API Reference](https://developer.atlassian.com/platform/forge/runtime-reference/)

## Migration to Custom UI

If you outgrow Forge UI, you can migrate to Custom UI:

1. Update manifest to use `resource` instead of `function` in modules
2. Create `src/frontend/` directories with Vite setup
3. Build static assets with `npm run build`
4. Deploy with `forge deploy`

See `.ai/workflows/creating-forge-app.md` for Custom UI setup details.
