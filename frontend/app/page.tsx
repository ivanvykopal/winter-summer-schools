'use client';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ColorModeToggle from '@/components/ColorModeToggle';
import SchoolsList from '@/components/SchoolsList';
import { School } from '@/types/school';
import { useEffect, useState } from 'react';

export default function Home() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSchoolsData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}/schools.json`);
        if (!response.ok) {
          throw new Error(`Failed to fetch schools data: ${response.status}`);
        }
        const result = await response.json();
        setSchools(result.data || result);
      } catch (err) {
        console.error('Error loading schools:', err);
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    };

    loadSchoolsData();
  }, []);

  return (
    <Container component="main" maxWidth="md" sx={{ px: { xs: 2, sm: 3 }, pb: 8 }}>
      <header>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between', pt: { xs: 4, sm: 7 } }}
        >
          <Typography variant="h1" sx={{ fontSize: { xs: '2.1rem', sm: '3rem' }, lineHeight: 1.05 }}>
            Summer & Winter Schools
          </Typography>
          <ColorModeToggle />
        </Stack>
        <Typography color="text.secondary" sx={{ mt: 1.5, mb: 3, maxWidth: '58ch', fontSize: { sm: '1.1rem' } }}>
          Schools in AI, machine learning and language technology for students and researchers, with dates,
          venues and application deadlines. The list is refreshed every week.
        </Typography>
      </header>

      <SchoolsList initialSchools={schools} loading={loading} error={error} />
    </Container>
  );
}
