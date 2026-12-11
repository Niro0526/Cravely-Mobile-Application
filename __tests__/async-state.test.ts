import { describe, expect, it } from '@jest/globals';
import searchReducer, { loadSearchResults } from '../src/features/search/searchSlice';
import recipeReducer, { loadRecipeDetails } from '../src/features/recipe/recipeSlice';
import type { MealSummary } from '../src/features/search/types';

const args = { category: 'Chicken', query: '' };
const meal: MealSummary = { idMeal: '52772', strMeal: 'Teriyaki Chicken Casserole', strMealThumb: 'https://example.com/meal.jpg', strCategory: 'Chicken' };

describe('async Redux state', () => {
  it('ignores an old search result after a newer request starts', () => {
    const first = loadSearchResults.pending('first', args);
    const second = loadSearchResults.pending('second', args);
    const afterFirst = searchReducer(undefined, first);
    const afterSecond = searchReducer(afterFirst, second);

    const staleResult = searchReducer(afterSecond, loadSearchResults.fulfilled([meal], 'first', args));
    expect(staleResult.meals).toEqual([]);
    expect(staleResult.mealsLoading).toBe(true);

    const latestResult = searchReducer(staleResult, loadSearchResults.fulfilled([meal], 'second', args));
    expect(latestResult.meals).toEqual([meal]);
    expect(latestResult.mealsLoading).toBe(false);
  });

  it('stores recipe detail loading and error states by recipe ID', () => {
    const pending = recipeReducer(undefined, loadRecipeDetails.pending('detail-1', '52772'));
    expect(pending.byId['52772'].loading).toBe(true);

    const rejected = recipeReducer(pending, loadRecipeDetails.rejected(new Error('offline'), 'detail-1', '52772'));
    expect(rejected.byId['52772'].loading).toBe(false);
    expect(rejected.byId['52772'].error).toBe('offline');
  });
});
