import { MoreHoriz } from '@mui/icons-material';
import { Box, Chip, type ChipProps, Stack, Tooltip } from '@mui/material';
import { useLayoutEffect, useRef, useState } from 'react';

export interface ChipDescriptor {
  key: string;
  label: string;
  color?: ChipProps['color'];
  variant?: ChipProps['variant'];
}

interface ChipOverflowGroupProps {
  chips: ChipDescriptor[];
}

const GAP_PX = 4;

const ChipOverflowGroup = ({ chips }: ChipOverflowGroupProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(chips.length);

  const signature = chips.map((chip) => chip.label).join('|');

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const compute = () => {
      const available = container.clientWidth;
      if (available === 0) {
        setVisibleCount(chips.length);
        return;
      }

      const nodes = Array.from(measure.children) as HTMLElement[];
      const chipWidths = nodes.slice(0, chips.length).map((node) => node.offsetWidth);
      const overflowWidth = nodes[chips.length]?.offsetWidth ?? 0;

      const fits = (limit: number, reserve: number) => {
        let total = 0;
        let count = 0;
        for (let i = 0; i < limit; i += 1) {
          const width = chipWidths[i] ?? 0;
          total += width + (i > 0 ? GAP_PX : 0);
          if (total + reserve > available) break;
          count += 1;
        }
        return count;
      };

      const withoutOverflow = fits(chips.length, 0);
      if (withoutOverflow === chips.length) {
        setVisibleCount(chips.length);
        return;
      }
      setVisibleCount(fits(chips.length, overflowWidth + GAP_PX));
    };

    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(container);
    return () => observer.disconnect();
  }, [signature, chips.length]);

  const visible = chips.slice(0, visibleCount);
  const hidden = chips.slice(visibleCount);

  return (
    <Box ref={containerRef} sx={{ position: 'relative', width: '100%', minWidth: 0 }}>
      <Stack direction="row" sx={{ flexWrap: 'nowrap', gap: `${GAP_PX}px`, overflow: 'hidden' }}>
        {visible.map((chip) => (
          <Chip
            key={chip.key}
            size="small"
            color={chip.color ?? 'default'}
            variant={chip.variant ?? 'filled'}
            label={chip.label}
          />
        ))}
        {hidden.length > 0 ? (
          <Tooltip
            arrow
            slotProps={{
              tooltip: {
                sx: {
                  bgcolor: 'background.paper',
                  color: 'text.primary',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.16)',
                  p: 1,
                  maxWidth: 'none',
                },
              },
              arrow: { sx: { color: 'background.paper' } },
            }}
            title={
              <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                {hidden.map((chip) => (
                  <Chip
                    key={chip.key}
                    size="small"
                    color={chip.color ?? 'default'}
                    variant={chip.variant ?? 'filled'}
                    label={chip.label}
                  />
                ))}
              </Stack>
            }
          >
            <Chip
              size="small"
              variant="outlined"
              icon={<MoreHoriz />}
              label={`+${hidden.length}`}
              sx={{ flexShrink: 0, cursor: 'default' }}
            />
          </Tooltip>
        ) : null}
      </Stack>

      <Stack
        ref={measureRef}
        aria-hidden
        direction="row"
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          visibility: 'hidden',
          pointerEvents: 'none',
          gap: `${GAP_PX}px`,
          flexWrap: 'nowrap',
        }}
      >
        {chips.map((chip) => (
          <Chip
            key={chip.key}
            size="small"
            color={chip.color ?? 'default'}
            variant={chip.variant ?? 'filled'}
            label={chip.label}
          />
        ))}
        <Chip size="small" variant="outlined" icon={<MoreHoriz />} label={`+${chips.length}`} />
      </Stack>
    </Box>
  );
};

export default ChipOverflowGroup;
