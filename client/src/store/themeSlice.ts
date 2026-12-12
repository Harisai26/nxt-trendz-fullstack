import { createSlice } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark';

const initialState: { mode: ThemeMode } = {
  mode: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
  },
});

export const { toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
