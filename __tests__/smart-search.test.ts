import { describe, expect, it, jest } from '@jest/globals';
import { filterMeals } from '../src/api/meals';
import { debounce } from '../src/features/search/debounce';
import type { MealSummary } from '../src/features/search/types';

const sample: MealSummary[] = [
  { idMeal: '1', strMeal: 'Lemon Chicken', strMealThumb: '', strCategory: 'Chicken' },
  { idMeal: '2', strMeal: 'Seafood Pasta', strMealThumb: '', strCategory: 'Seafood' },
  { idMeal: '3', strMeal: 'Chicken Soup', strMealThumb: '', strCategory: 'Chicken' },
];

describe('Smart Search', () => {
  it('keeps only results from the selected category chip', () => {
    expect(filterMeals(sample, 'Chicken', '').map((meal) => meal.idMeal)).toEqual(['1', '3']);
  });

  it('matches a recipe name without case sensitivity', () => {
    expect(filterMeals(sample, 'All', 'LEMON').map((meal) => meal.idMeal)).toEqual(['1']);
  });

  it('waits for the latest query before searching', () => {
    jest.useFakeTimers();
    const search = jest.fn<(query: string) => void>();
    const runSearch = debounce(search, 400);
    runSearch('le');
    jest.advanceTimersByTime(250);
    runSearch('lemon');
    jest.advanceTimersByTime(399);
    expect(search).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith('lemon');
    runSearch.cancel();
    jest.useRealTimers();
  });
});
