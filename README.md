# Cravely — Food discovery

Cravely supports validated DummyJSON sign-in, simulated account registration, secure token storage, and recipe discovery with debounced Smart Search.

## Run

1. Install dependencies with `npm install`.
2. Start Expo with `npm start` and open the project in Expo Go.
3. Use a DummyJSON account to sign in. Demo credentials: `emilys` / `emilyspass`.

Registration uses DummyJSON's simulated `POST /users/add` endpoint, then returns to the sign-in form.

After sign-in, Discover and Saved tabs are available. Smart Search waits 400 ms after typing before querying TheMealDB; category chips filter results, and unmatched searches show an empty state. Tap a recipe card to open its details, ingredients, and cooking instructions. The details screen receives the recipe ID and loads its own data. Use the heart on a recipe card or details screen to save or remove it; Saved recipes persist across app restarts.

## Validation

- Username and password inputs use Zod schemas and React Hook Form.
- Authentication calls are isolated in `src/api/auth.ts`.
- The access token is saved with Expo SecureStore and removed on sign out.
- Search and recipe-category requests are isolated in `src/api/meals.ts`.
- Recipe list and detail requests are isolated in `src/api/meals.ts`; detail screens fetch full data using only the recipe ID route parameter.
- File-based routes are in `src/app/`; `search` is the Smart Search screen and `recipe/[id]` loads the selected recipe details.
- Favourites are managed with Redux Toolkit and persisted in AsyncStorage.
- Run `npx tsc --noEmit`, `npm test`, and `npm run lint` to check the code.
