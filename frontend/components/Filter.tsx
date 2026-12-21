'use client';

import { useState } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import {
  AcUnit,
  CalendarMonth,
  Clear,
  Close,
  Search,
  Tune,
  WbSunny,
} from '@mui/icons-material';
import { colors } from '@/app/theme';
import type { RegistrationStatus, Season } from '@/lib/schools';

export type Filters = {
  query: string;
  season: Season | 'all';
  status: RegistrationStatus | 'all';
  startDateFrom: string;
  startDateTo: string;
  deadlineBefore: string;
  sortOrder: 'asc' | 'desc';
};

export const defaultFilters: Filters = {
  query: '',
  season: 'all',
  status: 'all',
  startDateFrom: '',
  startDateTo: '',
  deadlineBefore: '',
  sortOrder: 'asc',
};

/** Number of filters (besides the search text and sort order) that narrow the list. */
export function activeFilterCount(filters: Filters): number {
  return [
    filters.season !== 'all',
    filters.status !== 'all',
    filters.startDateFrom !== '',
    filters.startDateTo !== '',
    filters.deadlineBefore !== '',
  ].filter(Boolean).length;
}

type Props = {
  filters: Filters;
  onChange: (filters: Filters) => void;
  resultCount: number;
};

type ControlProps = Pick<Props, 'filters'> & { update: <K extends keyof Filters>(key: K, value: Filters[K]) => void };

function SeasonToggle({ filters, update, fullWidth }: ControlProps & { fullWidth?: boolean }) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      fullWidth={fullWidth}
      aria-label="Season"
      value={filters.season}
      onChange={(_, value: Filters['season'] | null) => value && update('season', value)}
    >
      <ToggleButton value="all">All</ToggleButton>
      <ToggleButton value="summer"><WbSunny sx={{ fontSize: 16 }} />Summer</ToggleButton>
      <ToggleButton value="winter"><AcUnit sx={{ fontSize: 16 }} />Winter</ToggleButton>
    </ToggleButtonGroup>
  );
}

function StatusSelect({ filters, update }: ControlProps) {
  return (
    <TextField
      select
      size="small"
      label="Registration"
      value={filters.status}
      onChange={(e) => update('status', e.target.value as Filters['status'])}
      sx={{ minWidth: 170 }}
    >
      <MenuItem value="all">Any status</MenuItem>
      <MenuItem value="open">Open</MenuItem>
      <MenuItem value="closed">Closed</MenuItem>
      <MenuItem value="unknown">Not announced</MenuItem>
    </TextField>
  );
}

function DateFields({ filters, update }: ControlProps) {
  const field = (key: 'startDateFrom' | 'startDateTo' | 'deadlineBefore', label: string) => (
    <TextField
      type="date"
      size="small"
      label={label}
      fullWidth
      value={filters[key]}
      onChange={(e) => update(key, e.target.value)}
      slotProps={{ inputLabel: { shrink: true } }}
    />
  );
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      {field('startDateFrom', 'Takes place from')}
      {field('startDateTo', 'Takes place until')}
      {field('deadlineBefore', 'Deadline on or before')}
    </Stack>
  );
}

export default function Filter({ filters, onChange, resultCount }: Props) {
  const [datesOpen, setDatesOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const update: ControlProps['update'] = (key, value) => onChange({ ...filters, [key]: value });
  const active = activeFilterCount(filters);
  const datesActive = filters.startDateFrom || filters.startDateTo || filters.deadlineBefore;
  const controls = { filters, update };

  return (
    <>
      <Stack direction="row" spacing={1.5} useFlexGap sx={{ alignItems: 'center', flexWrap: { md: 'wrap' } }}>
        <TextField
          size="small"
          placeholder="Search by name or place"
          value={filters.query}
          onChange={(e) => update('query', e.target.value)}
          sx={{ flex: 1, minWidth: { md: 240 } }}
          slotProps={{
            htmlInput: { 'aria-label': 'Search by name or place' },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: colors.muted }} />
                </InputAdornment>
              ),
              endAdornment: filters.query && (
                <InputAdornment position="end">
                  <IconButton size="small" aria-label="Clear search" onClick={() => update('query', '')}>
                    <Clear fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <Box sx={{ display: { xs: 'none', md: 'contents' } }}>
          <SeasonToggle {...controls} />
          <StatusSelect {...controls} />
          <Button
            variant={datesActive ? 'contained' : 'outlined'}
            color={datesActive ? 'primary' : 'inherit'}
            startIcon={<CalendarMonth />}
            aria-expanded={datesOpen}
            onClick={() => setDatesOpen((open) => !open)}
            sx={datesActive ? undefined : { borderColor: colors.line, bgcolor: colors.paper }}
          >
            Dates
          </Button>
        </Box>

        <Badge badgeContent={active} color="primary" sx={{ display: { md: 'none' } }}>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<Tune />}
            onClick={() => setDrawerOpen(true)}
            sx={{ borderColor: colors.line, bgcolor: colors.paper, height: 40 }}
          >
            Filters
          </Button>
        </Badge>
      </Stack>

      <Collapse in={datesOpen} sx={{ display: { xs: 'none', md: 'block' } }}>
        <Box sx={{ pt: 2 }}>
          <DateFields {...controls} />
        </Box>
      </Collapse>

      <Drawer
        anchor="bottom"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '90dvh' } } }}
      >
        <Stack spacing={3} sx={{ p: 2.5, pb: 'calc(20px + env(safe-area-inset-bottom))' }}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" component="h2" sx={{ fontFamily: 'var(--font-display)' }}>
              Filters
            </Typography>
            <IconButton aria-label="Close filters" onClick={() => setDrawerOpen(false)}>
              <Close />
            </IconButton>
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2">Season</Typography>
            <SeasonToggle {...controls} fullWidth />
          </Stack>
          <StatusSelect {...controls} />
          <Stack spacing={2}>
            <Typography variant="subtitle2">Dates</Typography>
            <DateFields {...controls} />
          </Stack>

          <Stack direction="row" spacing={1.5}>
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              disabled={active === 0}
              onClick={() => onChange({ ...defaultFilters, query: filters.query, sortOrder: filters.sortOrder })}
            >
              Clear filters
            </Button>
            <Button fullWidth variant="contained" onClick={() => setDrawerOpen(false)}>
              Show {resultCount} {resultCount === 1 ? 'school' : 'schools'}
            </Button>
          </Stack>
        </Stack>
      </Drawer>
    </>
  );
}
