import type { AppDispatch } from '../../store';
import type { MealSummary } from '../search/types';
import { showFavouriteToast } from './favouriteToastSlice';
import { toggleFavourite } from './favouritesSlice';

export function toggleFavouriteWithUndo(dispatch: AppDispatch, meal: MealSummary, wasSaved: boolean) {
  dispatch(toggleFavourite(meal));
  dispatch(showFavouriteToast({
    meal,
    undoToSaved: wasSaved,
    message: wasSaved ? 'Removed from saved recipes' : 'Added to saved recipes',
  }));
}
