# Letter Picker

A Jira Forge app that displays a custom dropdown field in the issue panel. Users can select from letters 'a', 'b', or 'c', and the app displays dynamic content based on their selection.

## Features

- Custom dropdown field with choices: a, b, c
- Dynamic content display that updates when selection changes
- Issue panel integration - appears in the sidebar of every Jira issue
- Built with Forge UI (declarative UI components)

## Architecture

This app uses **Forge UI** (not Custom UI), which means:
- **Simple Setup** - No frontend build process required
- **Declarative Components** - Uses React-like `@forge/ui` components
- **Server-Side Rendering** - UI is rendered by Forge, not client-side
- **Main Function** (`src/index.tsx`) - Forge UI app with dropdown and state management
- **Manifest** (`manifest.yml`) - Defines the app configuration and permissions

## Setup Instructions

### Prerequisites

- Node.js 22.x (use nvm to switch: `nvm use`)
- Forge CLI installed globally (`npm install -g @forge/cli`)
- A Jira Cloud site for testing

### Installation

1. **Navigate to the app directory**:
   ```bash
   cd apps/letter-picker
   ```

2. **Log in to Forge** (if not already logged in):
   ```bash
   forge login
   ```

3. **Register the app** (if not already registered):
   ```bash
   forge register
   ```
   This creates a unique app ID and updates the manifest.yml

4. **Deploy the app**:
   ```bash
   forge deploy
   ```
   This packages and deploys your Forge UI app to Atlassian's infrastructure

5. **Install the app on your Jira site**:
   ```bash
   forge install --site YOUR-SITE.atlassian.net
   ```
   Replace `YOUR-SITE` with your actual Jira site name

6. **View the app**:
   - Navigate to any Jira issue
   - Look for "Letter Picker" in the right sidebar
   - Select different letters from the dropdown to see the content change

## Development

### Using Forge Tunnel for Live Development

For instant updates without redeploying:

```bash
forge tunnel
```

This runs your code locally and forwards requests from Jira to your machine. Any changes you make to `src/index.tsx` will be reflected immediately in Jira (just refresh the page).

### Making Changes

1. **Update the UI**: Edit `src/index.tsx`
2. **Update permissions or modules**: Edit `manifest.yml`

After making changes:

**With Tunnel (Recommended for Development)**:
```bash
forge tunnel
# Keep this running, changes to src/index.tsx take effect immediately
# Just refresh the Jira page to see updates
```

**Without Tunnel (For Production)**:
```bash
forge deploy
```

### Debugging

```bash
forge logs --tail
```

This shows real-time logs from your Forge UI app. Use `console.log()` in your code to debug.

## Project Structure

```
letter-picker/
├── manifest.yml              # App configuration and modules
├── package.json             # Dependencies (@forge/ui)
├── README.md               # This file
└── src/
    └── index.tsx           # Forge UI app with dropdown component
```

**Simple!** No frontend build process, no static directories, no bundlers.

## How It Works

1. **App Load**: When a user views a Jira issue, Jira invokes the Forge function
2. **UI Rendering**: Forge UI renders the components defined in `src/index.tsx`
3. **Dropdown Interaction**: User selects a letter from the dropdown
4. **State Update**: `useState` hook updates the selected letter
5. **Re-render**: Forge UI re-renders with new content: "Thank you for selecting the letter 'X'."

## Customization

### Adding More Options

To add more letter options:

1. Edit [src/index.tsx](src/index.tsx)
2. Add new `<Option>` components to the `<Select>`:
   ```tsx
   <Option label="d" value="d" />
   <Option label="e" value="e" />
   ```
3. The `getContentForLetter` function automatically handles all values
4. Deploy or use tunnel to see changes

### Using More Forge UI Components

Forge UI provides many built-in components:
- `<Button>` - Interactive buttons
- `<Form>` - Form with inputs and submission
- `<Table>` - Data tables
- `<DatePicker>` - Date selection
- `<Checkbox>`, `<RadioGroup>`, etc.

See [Forge UI Components](https://developer.atlassian.com/platform/forge/ui-components/) for the full list.

### Adding Backend Logic

To fetch data from Jira API or external sources:

1. Import `@forge/api`:
   ```tsx
   import api, { route } from '@forge/api';
   ```
2. Fetch data in your component:
   ```tsx
   const [issueData, setIssueData] = useState(null);

   useEffect(() => {
     const fetchIssue = async () => {
       const response = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}`);
       const data = await response.json();
       setIssueData(data);
     };
     fetchIssue();
   }, []);
   ```

## Permissions

This app requests the following Jira permissions:

- `read:jira-work` - Read issue and project data
- `storage:app` - Store app data (not currently used but available)

To add more permissions, edit `manifest.yml` and redeploy.

## Troubleshooting

### App doesn't appear in Jira
- Check that the app is installed: `forge install list`
- Verify deployment succeeded: `forge deploy` should complete without errors
- Check forge logs: `forge logs --tail`

### Frontend not updating
- Make sure you ran `pnpm run build:frontend` after making changes
- Redeploy: `forge deploy`
- Hard refresh the browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Build errors
- Ensure Node.js 22.x is active: `node --version`
- Delete node_modules and reinstall: `cd src/frontend/issue-panel && rm -rf node_modules && pnpm install`

### Dropdown doesn't work
- Check browser console for JavaScript errors
- Verify the frontend built successfully - check that `static/issue-panel/` contains built files
- Check that vite.config.ts has `base: './'` set

## Next Steps

Ideas to extend this app:

1. **Persist Selection**: Use Forge Storage to save the user's selection
2. **More Complex Content**: Display images, cards, or rich content based on selection
3. **API Integration**: Fetch data from an external API based on the selected letter
4. **Multiple Dropdowns**: Add cascading dropdowns or multiple independent selections
5. **Atlassian Design System**: Use official Atlassian UI components for better styling

## Resources

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [Forge Custom UI](https://developer.atlassian.com/platform/forge/custom-ui/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)

## Support

For issues or questions:
- Check the [Forge community](https://community.developer.atlassian.com/c/forge/46)
- Review [Forge examples](https://developer.atlassian.com/platform/forge/example-apps/)
