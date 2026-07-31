import { FilterList } from '@mui/icons-material';
import { Alert, Badge, Box, Button, Drawer, Pagination, Stack, Typography } from '@mui/material';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';

import {
  AuctionCard,
  AuctionCardSkeleton,
  auctionsListOptions,
  mapAuctionCard,
} from '@/entities/auction';
import {
  AuctionsFilters,
  filtersToSearch,
  hasActiveFilters,
  PAGE_SIZE,
  searchToListRequest,
  useFilterDrawer,
  type AuctionsFilterValues,
} from '@/features/auctions-filter';

const route = getRouteApi('/');

const gridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
  gap: 2,
} as const;

const AuctionsListPage = () => {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const drawer = useFilterDrawer();

  const { page, ...filterValues } = search;
  const filters = filterValues;

  const request = searchToListRequest(search);
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    ...auctionsListOptions(request),
    placeholderData: keepPreviousData,
  });

  const applyFilters = (values: AuctionsFilterValues) => {
    void navigate({ search: filtersToSearch(values) });
    drawer.close();
  };

  const resetFilters = () => {
    void navigate({ search: { page: 1 } });
    drawer.close();
  };

  const changePage = (nextPage: number) => {
    void navigate({ search: (prev) => ({ ...prev, page: nextPage }) });
  };

  const filtersPanel = (
    <AuctionsFilters
      key={JSON.stringify(filters)}
      value={filters}
      onApply={applyFilters}
      onReset={resetFilters}
    />
  );

  const activeFilters = hasActiveFilters(filters);

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Аукционы
        </Typography>
        <Button
          color="inherit"
          startIcon={
            <Badge color="primary" variant="dot" invisible={!activeFilters}>
              <FilterList />
            </Badge>
          }
          onClick={drawer.open}
          sx={{ display: { md: 'none' } }}
        >
          Фильтры
        </Button>
      </Stack>

      <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            width: 300,
            flexShrink: 0,
            position: 'sticky',
            top: 88,
          }}
        >
          {filtersPanel}
        </Box>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {isError ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={() => void refetch()}>
                  Повторить
                </Button>
              }
            >
              Не удалось загрузить список аукционов
            </Alert>
          ) : isPending ? (
            <Box sx={gridSx}>
              {Array.from({ length: PAGE_SIZE }, (_, i) => (
                <AuctionCardSkeleton key={i} />
              ))}
            </Box>
          ) : data.items.length === 0 ? (
            <Stack spacing={1} sx={{ py: 8, textAlign: 'center', alignItems: 'center' }}>
              <Typography variant="h6">Аукционы не найдены</Typography>
              <Typography color="text.secondary">
                Попробуйте изменить параметры фильтрации.
              </Typography>
              {activeFilters ? (
                <Button variant="outlined" onClick={resetFilters}>
                  Сбросить фильтры
                </Button>
              ) : null}
            </Stack>
          ) : (
            <Stack spacing={2}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                Найдено: {data.meta.total_items}
              </Typography>
              <Box sx={{ ...gridSx, opacity: isPlaceholderData ? 0.6 : 1 }}>
                {data.items.map((item) => (
                  <AuctionCard key={item.uuid} auction={mapAuctionCard(item)} />
                ))}
              </Box>
              {data.meta.total_pages > 1 ? (
                <Stack sx={{ pt: 1, alignItems: 'center' }}>
                  <Pagination
                    count={data.meta.total_pages}
                    page={page}
                    onChange={(_, value) => changePage(value)}
                    color="primary"
                    sx={{ '& .MuiPaginationItem-root': { fontVariantNumeric: 'tabular-nums' } }}
                  />
                </Stack>
              ) : null}
            </Stack>
          )}
        </Box>
      </Box>

      <Drawer anchor="right" open={drawer.isOpen} onClose={drawer.close}>
        <Box sx={{ width: 300, p: 2 }} role="presentation">
          <Typography variant="h6" sx={{ mb: 2 }}>
            Фильтры
          </Typography>
          {filtersPanel}
        </Box>
      </Drawer>
    </Stack>
  );
};

export default AuctionsListPage;
