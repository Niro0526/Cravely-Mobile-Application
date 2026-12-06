import { describe, expect, it } from '@jest/globals';
import favouritesReducer, { hydrateFavourites, toggleFavourite } from '../src/features/favourites/favouritesSlice';
import type { MealSummary } from '../src/features/search/types';

const chicken: MealSummary = { idMeal: '1', strMeal: 'Lemon Chicken', strMealThumb: '', strCategory: 'Chicken' };
const pasta: MealSummary = { idMeal: '2', strMeal: 'Seafood Pasta', strMealThumb: '', strCategory: 'Seafood' };

describe('favourites', () => {
  it('adds a recipe from the discovery list', () => {
    expect(favouritesReducer([], toggleFavourite(chicken))).toEqual([chicken]);
  });

  it('removes a recipe when its saved heart is tapped again', () => {
    expect(favouritesReducer([chicken], toggleFavourite(chicken))).toEqual([]);
  });

  it('restores persisted items without duplicate recipe IDs', () => {
    expect(favouritesReducer([], hydrateFavourites([chicken, pasta, chicken]))).toEqual([chicken, pasta]);
  });
});
