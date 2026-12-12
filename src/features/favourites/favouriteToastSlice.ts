import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { MealSummary } from '../search/types';

export type FavouriteToast = { meal: MealSummary; undoToSaved: boolean; message: string };

const toastSlice = createSlice({
  name: 'favouriteToast',
  initialState: null as FavouriteToast | null,
  reducers: {
    showFavouriteToast(_state, action: PayloadAction<FavouriteToast>) { return action.payload; },
    clearFavouriteToast() { return null; },
  },
});

export const { showFavouriteToast, clearFavouriteToast } = toastSlice.actions;
export default toastSlice.reducer;
