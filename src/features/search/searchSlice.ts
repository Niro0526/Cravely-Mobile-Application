import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchCategories, fetchMeals } from '../../api/meals';
import type { MealSummary } from './types';

type SearchArgs = {
  category: string;
  query: string;
};

type SearchState = {
  categories: string[];
  categoriesLoading: boolean;
  categoryRequestId?: string;
  meals: MealSummary[];
  mealsLoading: boolean;
  mealsError: string | null;
  mealsRequestId?: string;
};

export const loadCategories = createAsyncThunk(
  'search/loadCategories',
  (_: void, { signal }) => fetchCategories(signal),
);

export const loadSearchResults = createAsyncThunk(
  'search/loadResults',
  ({ category, query }: SearchArgs, { signal }) => fetchMeals(category, query, signal),
);

const initialState: SearchState = {
  categories: ['All', 'Chicken', 'Seafood', 'Vegetarian', 'Dessert'],
  categoriesLoading: false,
  meals: [],
  mealsLoading: true,
  mealsError: null,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCategories.pending, (state, action) => {
        state.categoriesLoading = true;
        state.categoryRequestId = action.meta.requestId;
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        if (state.categoryRequestId !== action.meta.requestId) return;

        state.categories = ['All', ...new Set(action.payload.filter((category) => category !== 'All'))];
        state.categoriesLoading = false;
        state.categoryRequestId = undefined;
      })
      .addCase(loadCategories.rejected, (state, action) => {
        if (state.categoryRequestId !== action.meta.requestId) return;

        state.categoriesLoading = false;
        state.categoryRequestId = undefined;
      })
      .addCase(loadSearchResults.pending, (state, action) => {
        state.mealsLoading = true;
        state.mealsError = null;
        state.mealsRequestId = action.meta.requestId;
      })
      .addCase(loadSearchResults.fulfilled, (state, action) => {
        if (state.mealsRequestId !== action.meta.requestId) return;

        state.meals = action.payload;
        state.mealsLoading = false;
        state.mealsRequestId = undefined;
      })
      .addCase(loadSearchResults.rejected, (state, action) => {
        if (state.mealsRequestId !== action.meta.requestId) return;

        state.mealsLoading = false;
        state.mealsRequestId = undefined;
        if (!action.meta.aborted) {
          state.mealsError = action.error.message ?? 'Could not load recipes.';
        }
      });
  },
});

export default searchSlice.reducer;
