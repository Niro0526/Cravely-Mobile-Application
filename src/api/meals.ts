import type { MealSummary } from '../features/search/types';

export type MealDetails = MealSummary & {
  strInstructions?: string;
  strTags?: string;
  strSource?: string;
  strYoutube?: string;
  [key: string]: string | undefined;
};

type MealListResponse = {
  meals: MealSummary[] | null;
};

type MealDetailsResponse = {
  meals: MealDetails[] | null;
};

type CategoriesResponse = {
  categories: { strCategory: string }[];
};

const MEALS_API_URL = 'https://www.themealdb.com/api/json/v1/1';

async function get<TResponse>(path: string, signal?: AbortSignal): Promise<TResponse> {
  const response = await fetch(`${MEALS_API_URL}/${path}`, { signal });

  if (!response.ok) {
    throw new Error('Could not load recipes. Check your connection and try again.');
  }

  return response.json() as Promise<TResponse>;
}

export async function fetchCategories(signal?: AbortSignal): Promise<string[]> {
  const data = await get<CategoriesResponse>('categories.php', signal);
  return data.categories.map(({ strCategory }) => strCategory);
}

export function filterMeals(
  meals: MealSummary[],
  category: string,
  query: string,
): MealSummary[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const normalizedCategory = category.toLocaleLowerCase();

  return meals.filter((meal) => {
    const categoryMatches =
      category === 'All' ||
      !meal.strCategory ||
      meal.strCategory.toLocaleLowerCase() === normalizedCategory;
    const nameMatches = !normalizedQuery ||
      meal.strMeal.toLocaleLowerCase().includes(normalizedQuery);

    return categoryMatches && nameMatches;
  });
}

export async function fetchMeals(
  category: string,
  query: string,
  signal?: AbortSignal,
): Promise<MealSummary[]> {
  const normalizedQuery = query.trim();
  if (!normalizedQuery && category === 'All') {
    const categories = await fetchCategories(signal);
    const batches = await Promise.all(categories.map(async (item) => {
      const data = await get<MealListResponse>(`filter.php?c=${encodeURIComponent(item)}`, signal);
      return data.meals ?? [];
    }));
    return uniqueMeals(batches.flat());
  }

  const endpoint = normalizedQuery
    ? `search.php?s=${encodeURIComponent(normalizedQuery)}`
    : `filter.php?c=${encodeURIComponent(category)}`;
  const data = await get<MealListResponse>(endpoint, signal);

  return filterMeals(data.meals ?? [], category, normalizedQuery);
}

function uniqueMeals(meals: MealSummary[]): MealSummary[] {
  return Array.from(new Map(meals.map((meal) => [meal.idMeal, meal])).values());
}

export async function fetchMealDetails(
  id: string,
  signal?: AbortSignal,
): Promise<MealDetails> {
  const data = await get<MealDetailsResponse>(
    `lookup.php?i=${encodeURIComponent(id)}`,
    signal,
  );
  const meal = data.meals?.[0];

  if (!meal) {
    throw new Error('Recipe not found. It may have been removed.');
  }

  return meal;
}
