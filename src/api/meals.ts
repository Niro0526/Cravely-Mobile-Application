import type { MealSummary } from '../features/search/types';

const API = 'https://www.themealdb.com/api/json/v1/1';
type MealResponse = { meals: MealSummary[] | null };

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API}/${path}`, { signal });
  if (!response.ok) throw new Error('Could not load recipes. Check your connection and try again.');
  return response.json() as Promise<T>;
}

export async function fetchCategories(signal?: AbortSignal): Promise<string[]> {
  const data = await get<{ categories: { strCategory: string }[] }>('categories.php', signal);
  return data.categories.map(({ strCategory }) => strCategory);
}

export function filterMeals(meals: MealSummary[], category: string, query: string): MealSummary[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const normalizedCategory = category.toLocaleLowerCase();
  return meals.filter((meal) => {
    const categoryMatches = category === 'All' || !meal.strCategory || meal.strCategory.toLocaleLowerCase() === normalizedCategory;
    const nameMatches = !normalizedQuery || meal.strMeal.toLocaleLowerCase().includes(normalizedQuery);
    return categoryMatches && nameMatches;
  });
}

export async function fetchMeals(category: string, query: string, signal?: AbortSignal): Promise<MealSummary[]> {
  const normalizedQuery = query.trim();
  const endpoint = normalizedQuery
    ? `search.php?s=${encodeURIComponent(normalizedQuery)}`
    : `filter.php?c=${encodeURIComponent(category)}`;
  const data = await get<MealResponse>(endpoint, signal);
  return filterMeals(data.meals ?? [], category, normalizedQuery);
}
