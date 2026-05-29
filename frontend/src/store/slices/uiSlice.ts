import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  sidebarOpen: boolean;
  snackbar: { open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' };
}

const initialState: UiState = {
  sidebarOpen: true,
  snackbar: { open: false, message: '', severity: 'info' },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    showSnackbar(
      state,
      action: PayloadAction<{ message: string; severity?: 'success' | 'error' | 'info' | 'warning' }>,
    ) {
      state.snackbar = {
        open: true,
        message: action.payload.message,
        severity: action.payload.severity ?? 'info',
      };
    },
    closeSnackbar(state) {
      state.snackbar.open = false;
    },
  },
});

export const { toggleSidebar, showSnackbar, closeSnackbar } = uiSlice.actions;
export default uiSlice.reducer;
