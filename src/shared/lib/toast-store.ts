import { create } from 'zustand';

export type ToastSeverity = 'success' | 'error' | 'info';

interface ToastState {
  message: string | null;
  severity: ToastSeverity;
  show: (message: string, severity: ToastSeverity) => void;
  close: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  severity: 'info',
  show: (message, severity) => set({ message, severity }),
  close: () => set({ message: null }),
}));

export const toast = {
  success: (message: string) => useToastStore.getState().show(message, 'success'),
  error: (message: string) => useToastStore.getState().show(message, 'error'),
  info: (message: string) => useToastStore.getState().show(message, 'info'),
};
