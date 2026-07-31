import { Alert, Snackbar } from '@mui/material';

import { useToastStore } from '@/shared/lib/toast-store';

const ToastHost = () => {
  const message = useToastStore((state) => state.message);
  const severity = useToastStore((state) => state.severity);
  const close = useToastStore((state) => state.close);

  return (
    <Snackbar
      open={message !== null}
      autoHideDuration={4000}
      onClose={close}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert onClose={close} severity={severity} variant="filled" sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default ToastHost;
