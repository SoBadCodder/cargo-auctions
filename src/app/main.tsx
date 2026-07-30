import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';

import { AppProviders } from './providers/app-providers.component';
import { createAppRouter } from './router';

import { env } from '@/shared/config/env';
import { createQueryClient } from '@/shared/config/query-client';

async function bootstrap() {
  if (env.enableMocks) {
    const { enableMocking } = await import('@/shared/mocks/browser');
    await enableMocking();
  }

  const queryClient = createQueryClient();
  const router = createAppRouter(queryClient);

  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error('Root element #root not found');

  createRoot(rootElement).render(
    <StrictMode>
      <AppProviders queryClient={queryClient}>
        <RouterProvider router={router} />
      </AppProviders>
    </StrictMode>,
  );
}

void bootstrap();
