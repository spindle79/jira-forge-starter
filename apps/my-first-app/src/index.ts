import { storage } from '@forge/api';

export async function panelResolver(req: any) {
  const { context } = req;

  console.log('Panel resolver called for issue:', context.extension?.issue?.key);

  return {
    message: 'Hello from Forge!',
    issueKey: context.extension?.issue?.key || 'Unknown',
    timestamp: new Date().toISOString(),
  };
}
