import { createTheme } from '@mui/material/styles';

export const cardShadow =
  '0 0 0 1px rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.06), 0 2px 4px 0 rgba(0, 0, 0, 0.04)';
export const cardShadowHover =
  '0 0 0 1px rgba(0, 0, 0, 0.08), 0 4px 10px -3px rgba(0, 0, 0, 0.10), 0 10px 20px -4px rgba(0, 0, 0, 0.08)';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1f6feb' },
    background: { default: '#f5f6f8' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'Inter, Roboto, system-ui, -apple-system, sans-serif',
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        'h1, h2, h3, h4, h5, h6': {
          textWrap: 'balance',
        },
        body: {
          textWrap: 'pretty',
        },
      },
    },
  },
});
