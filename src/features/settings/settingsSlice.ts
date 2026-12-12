import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { themeMode: 'light' as ThemeMode },
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) { state.themeMode = action.payload; },
    restoreThemeMode(state, action: PayloadAction<ThemeMode>) { state.themeMode = action.payload; },
  },
});

export const { setThemeMode, restoreThemeMode } = settingsSlice.actions;
export default settingsSlice.reducer;
