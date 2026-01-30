# @jira-starter/utils

Shared utilities for the JIRA starter framework with 100% test coverage.

## Features

### Validation

- **isValidEmail**: Email address validation
- **isValidUrl**: URL validation
- **isDefined**: Type-safe defined check
- **isEmpty**: Empty value detection
- **isValidJiraKey**: JIRA issue key validation

### Formatting

- **truncate**: String truncation with ellipsis
- **capitalize**: First letter capitalization
- **formatCurrency**: Currency formatting with Intl
- **formatRelativeTime**: Relative time formatting
- **slugify**: URL-friendly slug generation
- **pluralize**: Smart pluralization

### Async

- **delay**: Promise-based delay
- **retry**: Retry with exponential backoff
- **timeout**: Add timeout to promises
- **debounce**: Debounce async functions
- **batchProcess**: Batch processing with concurrency control

### Styling

- **cn**: Tailwind CSS class merging

## Usage

### Validation

```typescript
import { isValidEmail, isValidJiraKey, isEmpty } from '@jira-starter/utils';

isValidEmail('user@example.com'); // true
isValidJiraKey('PROJ-123'); // true
isEmpty(''); // true
```

### Formatting

```typescript
import { truncate, formatCurrency, slugify } from '@jira-starter/utils';

truncate('Hello World', 8); // 'Hello...'
formatCurrency(1234.56); // '$1,234.56'
slugify('Hello World'); // 'hello-world'
```

### Async Operations

```typescript
import { retry, timeout, batchProcess } from '@jira-starter/utils';

// Retry with exponential backoff
const data = await retry(
  () => fetch('/api/data'),
  { maxAttempts: 3, baseDelay: 1000 }
);

// Add timeout to promise
const result = await timeout(
  fetch('/api/slow'),
  5000,
  'Request timed out'
);

// Batch process with concurrency limit
const results = await batchProcess(
  items,
  async (item) => processItem(item),
  5 // Max 5 concurrent
);
```

### Class Name Merging

```typescript
import { cn } from '@jira-starter/utils';

// Basic usage
cn('px-4 py-2', 'bg-blue-500'); // 'px-4 py-2 bg-blue-500'

// Tailwind class deduplication
cn('px-4', 'px-8'); // 'px-8'

// Conditional classes
cn('text-sm', isActive && 'font-bold');
cn('text-sm', { 'font-bold': isActive });
```

## Testing

All utilities have 100% test coverage.

```bash
pnpm test        # Run tests
pnpm test:watch  # Watch mode
pnpm type-check  # Type checking
```

## Type Safety

- All functions are strictly typed
- No `any` types used
- Comprehensive JSDoc documentation
- Type guards where applicable

## Dependencies

- **clsx**: Conditional class names
- **tailwind-merge**: Tailwind CSS class merging
