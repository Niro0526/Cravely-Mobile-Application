import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchMealDetails, type MealDetails } from '../../api/meals';

type RecipeEntry = {
  meal: MealDetails | null;
  loading: boolean;
  error: string | null;
  requestId?: string;
};

type RecipeState = {
  byId: Record<string, RecipeEntry>;
};

export const loadRecipeDetails = createAsyncThunk(
  'recipe/loadDetails',
  (id: string, { signal }) => fetchMealDetails(id, signal),
);

const initialState: RecipeState = {
  byId: {},
};

const recipeSlice = createSlice({
  name: 'recipe',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadRecipeDetails.pending, (state, action) => {
        const id = action.meta.arg;
        const entry = state.byId[id] ?? {
          meal: null,
          loading: false,
          error: null,
        };

        entry.loading = true;
        entry.error = null;
        entry.requestId = action.meta.requestId;
        state.byId[id] = entry;
      })
      .addCase(loadRecipeDetails.fulfilled, (state, action) => {
        const entry = state.byId[action.meta.arg];
        if (!entry || entry.requestId !== action.meta.requestId) return;

        entry.meal = action.payload;
        entry.loading = false;
        entry.error = null;
        entry.requestId = undefined;
      })
      .addCase(loadRecipeDetails.rejected, (state, action) => {
        const entry = state.byId[action.meta.arg];
        if (!entry || entry.requestId !== action.meta.requestId) return;

        entry.loading = false;
        entry.requestId = undefined;
        if (!action.meta.aborted) {
          entry.error = action.error.message ?? 'Could not load this recipe.';
        }
      });
  },
});

export default recipeSlice.reducer;
