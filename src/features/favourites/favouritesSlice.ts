import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { MealSummary } from '../search/types';

function uniqueById(meals: MealSummary[]): MealSummary[] {
  return Array.from(new Map(meals.map((meal) => [meal.idMeal, meal])).values());
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: [] as MealSummary[],
  reducers: {
    hydrateFavourites(_state, action: PayloadAction<MealSummary[]>) {
      return uniqueById(action.payload);
    },
    toggleFavourite(state, action: PayloadAction<MealSummary>) {
      const mealId = action.payload.idMeal;
      const isSaved = state.some((meal) => meal.idMeal === mealId);

      if (isSaved) {
        return state.filter((meal) => meal.idMeal !== mealId);
      }

      state.push(action.payload);
    },
    setFavouriteState(state, action: PayloadAction<{ meal: MealSummary; saved: boolean }>) {
      const exists = state.some((meal) => meal.idMeal === action.payload.meal.idMeal);
      if (action.payload.saved && !exists) state.push(action.payload.meal);
      if (!action.payload.saved && exists) {
        return state.filter((meal) => meal.idMeal !== action.payload.meal.idMeal);
      }
    },
  },
});

export const { hydrateFavourites, toggleFavourite, setFavouriteState } = favouritesSlice.actions;
export default favouritesSlice.reducer;
