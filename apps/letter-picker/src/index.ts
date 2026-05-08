import { storage } from '@forge/api';

export async function panelResolver(req: any) {
  const { context } = req;

  console.log('Letter picker panel resolver called for issue:', context.extension?.issue?.key);

  return {
    message: 'Welcome to Letter Picker!',
    issueKey: context.extension?.issue?.key || 'Unknown',
    timestamp: new Date().toISOString(),
  };
}
