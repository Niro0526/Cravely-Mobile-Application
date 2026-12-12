import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import recipeReducer from '../features/recipe/recipeSlice';
import searchReducer from '../features/search/searchSlice';
import favouriteToastReducer from '../features/favourites/favouriteToastSlice';
import settingsReducer from '../features/settings/settingsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    search: searchReducer,
    recipe: recipeReducer,
    favouriteToast: favouriteToastReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
