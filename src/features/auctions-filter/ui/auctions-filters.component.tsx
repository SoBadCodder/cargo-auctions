import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { AuctionStatus, AuctionType, CityDto } from '@/shared/api/contracts';
import { auctionStatusLabels, auctionTypeLabels } from '@/entities/auction';

import { citiesOptions } from '../api/cities';
import type { AuctionsFilterValues } from '../model/filters-to-search';
import ClearAdornment from '@/shared/ui/clear-adornment.component';
import StatusChips from './status-chips.component';

interface AuctionsFiltersProps {
  value: AuctionsFilterValues;
  onApply: (values: AuctionsFilterValues) => void;
  onReset: () => void;
}

interface FormState {
  cargo_num: string;
  status: AuctionStatus | '';
  statuses: AuctionStatus[];
  auc_type: AuctionType | '';
  load_city: string;
  unload_city: string;
  load_date_from: string;
  load_date_to: string;
  is_available: boolean;
  is_bidder: boolean;
  price_from: string;
  price_to: string;
}

const statusEntries = Object.entries(auctionStatusLabels) as [AuctionStatus, string][];
const typeEntries = Object.entries(auctionTypeLabels) as [AuctionType, string][];

function fromValues(value: AuctionsFilterValues): FormState {
  return {
    cargo_num: value.cargo_num ?? '',
    status: value.status ?? '',
    statuses: value.statuses ?? [],
    auc_type: value.auc_type ?? '',
    load_city: value.load_city ?? '',
    unload_city: value.unload_city ?? '',
    load_date_from: value.load_date_from ?? '',
    load_date_to: value.load_date_to ?? '',
    is_available: value.is_available ?? false,
    is_bidder: value.is_bidder ?? false,
    price_from: value.price_from?.toString() ?? '',
    price_to: value.price_to?.toString() ?? '',
  };
}

function toValues(form: FormState): AuctionsFilterValues {
  const values: AuctionsFilterValues = {};
  if (form.cargo_num.trim()) values.cargo_num = form.cargo_num.trim();
  if (form.status) values.status = form.status;
  if (form.statuses.length > 0) values.statuses = form.statuses;
  if (form.auc_type) values.auc_type = form.auc_type;
  if (form.load_city) values.load_city = form.load_city;
  if (form.unload_city) values.unload_city = form.unload_city;
  if (form.load_date_from) values.load_date_from = form.load_date_from;
  if (form.load_date_to) values.load_date_to = form.load_date_to;
  if (form.is_available) values.is_available = true;
  if (form.is_bidder) values.is_bidder = true;
  const from = Number(form.price_from);
  if (form.price_from !== '' && Number.isFinite(from) && from >= 0) values.price_from = from;
  const to = Number(form.price_to);
  if (form.price_to !== '' && Number.isFinite(to) && to >= 0) values.price_to = to;
  return values;
}

export const AuctionsFilters = ({ value, onApply, onReset }: AuctionsFiltersProps) => {
  const { data: cities = [] } = useQuery(citiesOptions());
  const [form, setForm] = useState<FormState>(() => fromValues(value));

  const patch = (changes: Partial<FormState>) => setForm((prev) => ({ ...prev, ...changes }));
  const cityValue = (id: string): CityDto | null => cities.find((city) => city.id === id) ?? null;

  const handleReset = () => {
    setForm(fromValues({}));
    onReset();
  };

  return (
    <Stack
      component="form"
      spacing={2}
      onSubmit={(event) => {
        event.preventDefault();
        onApply(toValues(form));
      }}
    >
      <TextField
        label="Номер заявки"
        size="small"
        value={form.cargo_num}
        onChange={(e) => patch({ cargo_num: e.target.value })}
        slotProps={{
          input: {
            endAdornment: (
              <ClearAdornment
                visible={form.cargo_num !== ''}
                onClear={() => patch({ cargo_num: '' })}
              />
            ),
          },
        }}
      />

      <TextField
        select
        label="Статус"
        size="small"
        value={form.status}
        onChange={(e) => patch({ status: e.target.value as AuctionStatus | '' })}
        slotProps={{
          input: {
            endAdornment: (
              <ClearAdornment
                visible={form.status !== ''}
                offsetForSelect
                onClear={() => patch({ status: '' })}
              />
            ),
          },
        }}
      >
        <MenuItem value="">Любой</MenuItem>
        {statusEntries.map(([code, label]) => (
          <MenuItem key={code} value={code}>
            {label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Статусы (несколько)"
        size="small"
        value={form.statuses}
        slotProps={{
          select: {
            multiple: true,
            renderValue: (selected) => <StatusChips statuses={selected as AuctionStatus[]} />,
          },
          input: {
            endAdornment: (
              <ClearAdornment
                visible={form.statuses.length > 0}
                offsetForSelect
                onClear={() => patch({ statuses: [] })}
              />
            ),
          },
        }}
        onChange={(e) => patch({ statuses: e.target.value as unknown as AuctionStatus[] })}
      >
        {statusEntries.map(([code, label]) => (
          <MenuItem key={code} value={code}>
            {label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Тип аукциона"
        size="small"
        value={form.auc_type}
        onChange={(e) => patch({ auc_type: e.target.value as AuctionType | '' })}
        slotProps={{
          input: {
            endAdornment: (
              <ClearAdornment
                visible={form.auc_type !== ''}
                offsetForSelect
                onClear={() => patch({ auc_type: '' })}
              />
            ),
          },
        }}
      >
        <MenuItem value="">Любой</MenuItem>
        {typeEntries.map(([code, label]) => (
          <MenuItem key={code} value={code}>
            {label}
          </MenuItem>
        ))}
      </TextField>

      <Autocomplete
        options={cities}
        getOptionLabel={(city) => city.name}
        value={cityValue(form.load_city)}
        onChange={(_, city) => patch({ load_city: city?.id ?? '' })}
        renderInput={(params) => <TextField {...params} label="Город погрузки" size="small" />}
      />

      <Autocomplete
        options={cities}
        getOptionLabel={(city) => city.name}
        value={cityValue(form.unload_city)}
        onChange={(_, city) => patch({ unload_city: city?.id ?? '' })}
        renderInput={(params) => <TextField {...params} label="Город выгрузки" size="small" />}
      />

      <Stack direction="row" spacing={1}>
        <TextField
          label="Погрузка с"
          type="date"
          size="small"
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
          value={form.load_date_from}
          onChange={(e) => patch({ load_date_from: e.target.value })}
        />
        <TextField
          label="Погрузка по"
          type="date"
          size="small"
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
          value={form.load_date_to}
          onChange={(e) => patch({ load_date_to: e.target.value })}
        />
      </Stack>

      <Stack direction="row" spacing={1}>
        <TextField
          label="Цена от"
          type="number"
          size="small"
          fullWidth
          value={form.price_from}
          onChange={(e) => patch({ price_from: e.target.value })}
          slotProps={{
            input: {
              endAdornment: (
                <ClearAdornment
                  visible={form.price_from !== ''}
                  onClear={() => patch({ price_from: '' })}
                />
              ),
            },
          }}
        />
        <TextField
          label="Цена до"
          type="number"
          size="small"
          fullWidth
          value={form.price_to}
          onChange={(e) => patch({ price_to: e.target.value })}
          slotProps={{
            input: {
              endAdornment: (
                <ClearAdornment
                  visible={form.price_to !== ''}
                  onClear={() => patch({ price_to: '' })}
                />
              ),
            },
          }}
        />
      </Stack>

      <Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={form.is_available}
              onChange={(e) => patch({ is_available: e.target.checked })}
            />
          }
          label="Только доступные"
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={form.is_bidder}
              onChange={(e) => patch({ is_bidder: e.target.checked })}
            />
          }
          label="Только мои"
        />
      </Box>

      <Stack direction="row" spacing={1}>
        <Button type="submit" variant="contained" fullWidth>
          Применить
        </Button>
        <Button type="button" variant="outlined" fullWidth onClick={handleReset}>
          Сбросить
        </Button>
      </Stack>
    </Stack>
  );
};

export default AuctionsFilters;
