import React, { useState, useEffect } from 'react';
import ForgeReconciler, { Text, Stack, Heading, Box, Lozenge } from '@forge/react';
import { invoke } from '@forge/bridge';

interface PanelData {
  message: string;
  issueKey: string;
  timestamp: string;
}

const App = () => {
  const [data, setData] = useState<PanelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const result = await invoke<PanelData>('panel-resolver', {});
        setData(result);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <Text>Loading...</Text>;
  }

  if (error) {
    return (
      <Box padding="space.200" backgroundColor="color.background.danger">
        <Stack space="space.100">
          <Heading size="small">Error</Heading>
          <Text>{error}</Text>
        </Stack>
      </Box>
    );
  }

  if (!data) {
    return <Text>No data available</Text>;
  }

  return (
    <Stack space="space.300">
      <Heading size="medium">My First Forge App</Heading>

      <Stack space="space.150">
        <Stack space="space.050">
          <Text weight="bold">Message:</Text>
          <Text>{data.message}</Text>
        </Stack>

        <Stack space="space.050">
          <Text weight="bold">Issue Key:</Text>
          <Lozenge appearance="default">{data.issueKey}</Lozenge>
        </Stack>

        <Stack space="space.050">
          <Text weight="bold">Timestamp:</Text>
          <Text size="small">{new Date(data.timestamp).toLocaleString()}</Text>
        </Stack>
      </Stack>

      <Box padding="space.200" backgroundColor="color.background.success.subtle">
        <Text>Your Forge app is running successfully!</Text>
      </Box>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
