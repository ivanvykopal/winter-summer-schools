'use client';

import { Fragment, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ExpandMore, SwapVert } from '@mui/icons-material';
import Filter, { activeFilterCount, defaultFilters, Filters } from '@/components/Filter';
import SchoolRow, { SchoolItem } from '@/components/SchoolRow';
import { formatMonth, parseDate, registrationStatus, season, todayMs } from '@/lib/schools';
import { School } from '@/types/school';

type Props = {
  initialSchools: School[];
  loading?: boolean;
  error?: string | null;
};

type Group = { key: string; title: string; items: SchoolItem[] };

/** Sorts by start date and groups by start month; schools without dates come last. */
function groupByMonth(items: SchoolItem[], order: Filters['sortOrder']): Group[] {
  const dated = items.filter((item) => !isNaN(item.start));
  dated.sort((a, b) => (order === 'asc' ? a.start - b.start : b.start - a.start));

  const groups: Group[] = [];
  for (const item of dated) {
    const title = formatMonth(item.start);
    const last = groups[groups.length - 1];
    if (last?.title === title) last.items.push(item);
    else groups.push({ key: title, title, items: [item] });
  }

  const undated = items.filter((item) => isNaN(item.start));
  if (undated.length > 0) groups.push({ key: 'undated', title: 'Dates not announced', items: undated });
  return groups;
}

function GroupList({ groups, today }: { groups: Group[]; today: number }) {
  return (
    <Stack spacing={{ xs: 3, sm: 4 }}>
      {groups.map((group) => (
        <Box component="section" key={group.key} aria-labelledby={`month-${group.key}`}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'baseline', mb: 1, px: { xs: 0.5, sm: 0 } }}>
            <Typography id={`month-${group.key}`} variant="h2" sx={{ fontSize: { xs: '1.25rem', sm: '1.45rem' } }}>
              {group.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {group.items.length} {group.items.length === 1 ? 'school' : 'schools'}
            </Typography>
          </Stack>
          <Box
            sx={{
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
              px: { xs: 1.5, sm: 3 },
            }}
          >
            {group.items.map((item, i) => (
              <Fragment key={`${item.school.name}-${item.school.start_date}-${i}`}>
                {i > 0 && <Divider />}
                <SchoolRow item={item} today={today} />
              </Fragment>
            ))}
          </Box>
        </Box>
      ))}
    </Stack>
  );
}

export default function SchoolsList({ initialSchools, loading, error }: Props) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [showPast, setShowPast] = useState(false);
  const [today] = useState(todayMs);

  const items = useMemo<SchoolItem[]>(
    () =>
      initialSchools.map((school) => ({
        school,
        start: parseDate(school.start_date),
        end: parseDate(school.end_date),
        deadline: parseDate(school.application_deadline),
        season: season(school),
        status: registrationStatus(school),
      })),
    [initialSchools],
  );

  const { upcoming, past, upcomingTotal } = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    const from = filters.startDateFrom ? parseDate(filters.startDateFrom) : -Infinity;
    const to = filters.startDateTo ? parseDate(filters.startDateTo) : Infinity;
    const deadlineLimit = parseDate(filters.deadlineBefore);
    const lastDay = (item: SchoolItem) => (isNaN(item.end) ? item.start : item.end);

    const matches = items.filter((item) => {
      const { school } = item;
      if (query && !`${school.name} ${school.venue}`.toLowerCase().includes(query)) return false;
      if (filters.season !== 'all' && item.season !== filters.season) return false;
      if (filters.status !== 'all' && item.status !== filters.status) return false;
      if (filters.startDateFrom || filters.startDateTo) {
        if (isNaN(item.start) || item.start > to || lastDay(item) < from) return false;
      }
      if (!isNaN(deadlineLimit) && !isNaN(item.deadline) && item.deadline > deadlineLimit) return false;
      return true;
    });

    const isPast = (item: SchoolItem) => lastDay(item) < today;
    return {
      upcoming: matches.filter((item) => !isPast(item)),
      past: matches.filter(isPast),
      upcomingTotal: items.filter((item) => !isPast(item)).length,
    };
  }, [items, filters, today]);

  const upcomingGroups = useMemo(() => groupByMonth(upcoming, filters.sortOrder), [upcoming, filters.sortOrder]);
  const pastGroups = useMemo(
    () => (showPast ? groupByMonth(past, filters.sortOrder === 'asc' ? 'desc' : 'asc') : []),
    [past, showPast, filters.sortOrder],
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
        <CircularProgress aria-label="Loading schools" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h6" component="p">The list of schools could not be loaded.</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {error}. Reload the page to try again.
        </Typography>
      </Box>
    );
  }

  const narrowed = filters.query !== '' || activeFilterCount(filters) > 0;

  return (
    <>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          mx: { xs: -2, sm: -3 },
          px: { xs: 2, sm: 3 },
          py: 1.5,
          bgcolor: 'color-mix(in srgb, var(--mui-palette-background-default) 92%, transparent)',
          backdropFilter: 'blur(8px)',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Filter filters={filters} onChange={setFilters} resultCount={upcoming.length} />
      </Box>

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', mt: 2.5, mb: 2, minHeight: 32 }}
      >
        <Typography color="text.secondary" aria-live="polite" sx={{ flex: 1 }}>
          {narrowed
            ? `${upcoming.length} of ${upcomingTotal} match`
            : `${upcomingTotal} upcoming schools`}
        </Typography>
        {narrowed && (
          <Button size="small" onClick={() => setFilters({ ...defaultFilters, sortOrder: filters.sortOrder })}>
            Clear all
          </Button>
        )}
        <Button
          size="small"
          color="inherit"
          startIcon={<SwapVert />}
          onClick={() => setFilters({ ...filters, sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })}
          sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
        >
          {filters.sortOrder === 'asc' ? 'Soonest first' : 'Latest first'}
        </Button>
      </Stack>

      {upcomingGroups.length > 0 ? (
        <GroupList groups={upcomingGroups} today={today} />
      ) : (
        <Box sx={{ py: 6, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
          <Typography variant="h6" component="p">No upcoming schools match these filters</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Widen the dates or clear the filters to see more.
          </Typography>
        </Box>
      )}

      {past.length > 0 && (
        <Box sx={{ mt: 5 }}>
          <Button
            color="inherit"
            onClick={() => setShowPast((open) => !open)}
            aria-expanded={showPast}
            endIcon={
              <ExpandMore sx={{ transition: 'transform 200ms', transform: showPast ? 'rotate(180deg)' : 'none' }} />
            }
            sx={{ color: 'text.secondary', mb: 2 }}
          >
            {showPast ? 'Hide' : 'Show'} {past.length} past {past.length === 1 ? 'school' : 'schools'}
          </Button>
          {showPast && <GroupList groups={pastGroups} today={today} />}
        </Box>
      )}
    </>
  );
}
