'use client';

import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AcUnit, ExpandMore, OpenInNew, Place, Schedule, WbSunny } from '@mui/icons-material';
import { colors, seasonColors } from '@/app/theme';
import {
  daysBetween,
  formatDate,
  formatDay,
  formatRange,
  formatShortMonth,
  type RegistrationStatus,
  type Season,
} from '@/lib/schools';
import { School } from '@/types/school';

export type SchoolItem = {
  school: School;
  start: number;
  end: number;
  deadline: number;
  season: Season | null;
  status: RegistrationStatus;
};

function DateTile({ start, season }: { start: number; season: Season | null }) {
  const palette = seasonColors[season ?? 'none'];
  const SeasonIcon = season === 'summer' ? WbSunny : AcUnit;
  return (
    <Box
      aria-hidden
      sx={{
        width: { xs: 60, sm: 76 },
        flexShrink: 0,
        alignSelf: 'flex-start',
        borderRadius: 1.5,
        bgcolor: palette.tile,
        color: palette.text,
        textAlign: 'center',
        py: { xs: 1, sm: 1.25 },
      }}
    >
      <Typography
        sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: { xs: 26, sm: 32 }, lineHeight: 1 }}
      >
        {isNaN(start) ? '?' : formatDay(start)}
      </Typography>
      <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.5 }}>
        {isNaN(start) ? 'TBA' : formatShortMonth(start)}
      </Typography>
      {season && <SeasonIcon sx={{ fontSize: 15, mt: 0.5, color: palette.accent }} />}
    </Box>
  );
}

function DeadlineLine({ deadline, status, today }: { deadline: number; status: RegistrationStatus; today: number }) {
  if (isNaN(deadline)) {
    if (status === 'open') return <>Applications open, no deadline listed</>;
    return null;
  }
  const left = daysBetween(today, deadline);
  if (left < 0) return <>Deadline passed on {formatDate(deadline)}</>;
  const soon = left <= 14;
  return (
    <Box component="span" sx={soon ? { color: 'warning.main', fontWeight: 600 } : undefined}>
      Apply by {formatDate(deadline)}
      {left === 0 ? ' (today)' : ` (${left} ${left === 1 ? 'day' : 'days'} left)`}
    </Box>
  );
}

const statusChip: Record<RegistrationStatus, { label: string; color: 'success' | 'default' } | null> = {
  open: { label: 'Open', color: 'success' },
  closed: { label: 'Closed', color: 'default' },
  unknown: null,
};

export default function SchoolRow({ item, today }: { item: SchoolItem; today: number }) {
  const { school, start, end, deadline, season, status } = item;
  const [expanded, setExpanded] = useState(false);
  const descriptionId = useId();
  // Registration status is stale once a school is over, so past rows show no chip.
  const chip = (isNaN(end) ? start : end) < today ? null : statusChip[status];
  const days = isNaN(start) || isNaN(end) ? NaN : daysBetween(start, end) + 1;

  return (
    <Box component="article" sx={{ display: 'flex', gap: { xs: 1.5, sm: 2.5 }, py: { xs: 2, sm: 2.5 } }}>
      <DateTile start={start} season={season} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Typography
            variant="h3"
            sx={{ fontSize: { xs: '1.05rem', sm: '1.2rem' }, lineHeight: 1.3, overflowWrap: 'anywhere' }}
          >
            {school.link ? (
              <Link href={school.link} target="_blank" rel="noopener" color="inherit">
                {school.name}
              </Link>
            ) : (
              school.name
            )}
          </Typography>
          {chip && (
            <Chip
              size="small"
              label={chip.label}
              color={chip.color}
              variant={status === 'open' ? 'filled' : 'outlined'}
              sx={{ flexShrink: 0 }}
            />
          )}
        </Stack>

        <Stack spacing={0.5} sx={{ mt: 0.75, color: 'text.secondary', fontSize: { xs: 14, sm: 15 } }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'flex-start' }}>
            <Place sx={{ fontSize: 18, mt: '2px' }} />
            <span>{school.venue || 'Venue not announced'}</span>
          </Stack>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'flex-start' }}>
            <Schedule sx={{ fontSize: 18, mt: '2px' }} />
            <span>
              {isNaN(start) ? 'Dates not announced' : formatRange(start, end)}
              {days > 1 && ` (${days} days)`}
              {(!isNaN(deadline) || status === 'open') && <br />}
              <DeadlineLine deadline={deadline} status={status} today={today} />
            </span>
          </Stack>
        </Stack>

        <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap' }}>
          {school.description && (
            <Button
              size="small"
              color="inherit"
              endIcon={
                <ExpandMore sx={{ transition: 'transform 200ms', transform: expanded ? 'rotate(180deg)' : 'none' }} />
              }
              aria-expanded={expanded}
              aria-controls={descriptionId}
              onClick={() => setExpanded((open) => !open)}
              sx={{ px: 1.5, bgcolor: colors.background }}
            >
              About this school
            </Button>
          )}
          {school.link && (
            <Button
              size="small"
              href={school.link}
              target="_blank"
              rel="noopener"
              endIcon={<OpenInNew sx={{ fontSize: 16 }} />}
              sx={{ px: 1.5 }}
            >
              Website
            </Button>
          )}
        </Stack>

        {school.description && (
          <Collapse in={expanded} id={descriptionId}>
            <Typography sx={{ mt: 1.5, maxWidth: '68ch', lineHeight: 1.65, fontSize: 15, color: colors.ink }}>
              {school.description}
            </Typography>
          </Collapse>
        )}
      </Box>
    </Box>
  );
}
