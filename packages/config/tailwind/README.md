# @jira-starter/config-tailwind

Shared Tailwind CSS configuration for the JIRA starter framework.

## Features

### Atlassian Design System Colors

- **Brand colors**: Full palette from 50-900
- **Status colors**: JIRA issue status colors (new, inProgress, done)
- **Priority colors**: JIRA priority levels (highest to lowest)

### Extended Spacing

Additional spacing utilities for larger layouts (72, 84, 96).

## Usage

Create `tailwind.config.js` in your package:

```javascript
const baseConfig = require('@jira-starter/config-tailwind');

/** @type {import('tailwindcss').Config} */
module.exports = {
  ...baseConfig,
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    // Add additional content paths
  ],
};
```

## Color Palette

### Brand Colors

```css
bg-brand-50  /* Lightest */
bg-brand-500 /* Primary */
bg-brand-900 /* Darkest */
```

### Status Colors

```css
bg-status-new         /* Purple for new issues */
bg-status-inProgress  /* Blue for in-progress issues */
bg-status-done        /* Green for completed issues */
```

### Priority Colors

```css
bg-priority-highest  /* Red */
bg-priority-high     /* Orange */
bg-priority-medium   /* Yellow */
bg-priority-low      /* Green */
bg-priority-lowest   /* Cyan */
```

## Integration with Atlaskit

This configuration complements `@atlaskit/*` components by providing utility classes for custom components while maintaining design consistency with the Atlassian Design System.
