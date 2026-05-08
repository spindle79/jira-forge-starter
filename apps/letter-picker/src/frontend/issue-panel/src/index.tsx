import React, { useState, useEffect } from 'react';
import ForgeReconciler, { Text, Select, Stack, Heading, Box, Label } from '@forge/react';
import { invoke } from '@forge/bridge';

interface AppData {
  message: string;
  issueKey?: string;
  timestamp: string;
}

type Letter = 'a' | 'b' | 'c';

const App = () => {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLetter, setSelectedLetter] = useState<Letter>('a');

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const result = await invoke<AppData>('panel-resolver', {});
        setData(result);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const getContentForLetter = (letter: Letter): string => {
    switch (letter) {
      case 'a':
        return "Thank you for selecting the letter 'a'.";
      case 'b':
        return "Thank you for selecting the letter 'b'.";
      case 'c':
        return "Thank you for selecting the letter 'c'.";
      default:
        return '';
    }
  };

  const letterOptions = [
    { label: 'a', value: 'a' },
    { label: 'b', value: 'b' },
    { label: 'c', value: 'c' },
  ];

  if (loading) {
    return <Text>Loading...</Text>;
  }

  return (
    <Stack space="space.200">
      <Heading as="h2">Letter Picker</Heading>

      <Label labelFor="letter-select">Choose a letter</Label>
      <Select
        id="letter-select"
        name="letter"
        value={letterOptions.find((o) => o.value === selectedLetter) ?? null}
        options={letterOptions}
        placeholder="Choose a letter"
        onChange={(option) => option && !Array.isArray(option) && setSelectedLetter(option.value as Letter)}
      />

      <Box padding="space.200" backgroundColor="color.background.accent.gray.subtler">
        <Text>{getContentForLetter(selectedLetter)}</Text>
      </Box>

      {data?.issueKey && (
        <Stack space="space.100">
          <Text>Issue: {data.issueKey}</Text>
          <Text>Last updated: {new Date(data.timestamp).toLocaleString()}</Text>
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
