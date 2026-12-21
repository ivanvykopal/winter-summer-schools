'use client';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useColorScheme } from '@mui/material/styles';
import { DarkModeOutlined, LightModeOutlined } from '@mui/icons-material';

/** Switches between light and dark; until the visitor picks one, the system setting applies. */
export default function ColorModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  const current = mode === 'system' ? systemMode : mode;
  // `mode` is unknown during server render and the first client render; keep the space to avoid a jump.
  if (!current) return <Box sx={{ width: 40, height: 40, flexShrink: 0 }} />;

  const next = current === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} mode`;
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} onClick={() => setMode(next)} sx={{ flexShrink: 0 }}>
        {current === 'dark' ? <LightModeOutlined /> : <DarkModeOutlined />}
      </IconButton>
    </Tooltip>
  );
}
