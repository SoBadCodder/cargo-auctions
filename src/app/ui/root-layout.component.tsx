import { AppBar, Box, Container, Toolbar, Typography } from '@mui/material';
import { Link, Outlet } from '@tanstack/react-router';
import { lazy, Suspense } from 'react';

import { env } from '@/shared/config/env';

const TanStackRouterDevtools = env.isDev
  ? lazy(() =>
      import('@tanstack/router-devtools').then((m) => ({ default: m.TanStackRouterDevtools })),
    )
  : () => null;

export function RootLayout() {
  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="default" elevation={1}>
        <Toolbar>
          <Typography
            component={Link}
            to="/"
            variant="h6"
            sx={{ fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
          >
            Грузовые аукционы
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Outlet />
      </Container>
      <Suspense>
        <TanStackRouterDevtools />
      </Suspense>
    </Box>
  );
}
