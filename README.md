# Cravely — Food discovery

Cravely supports validated DummyJSON sign-in, simulated account registration, secure token storage, and recipe discovery with debounced Smart Search.

## Run

1. Install dependencies with `npm install`.
2. Start Expo with `npm start` and open the project in Expo Go.
3. Use a DummyJSON account to sign in. Demo credentials: `emilys` / `emilyspass`.

Registration uses DummyJSON's simulated `POST /users/add` endpoint, then returns to the sign-in form.

After sign-in, Smart Search opens. Search waits 400 ms after typing before querying TheMealDB; category chips filter the results, and unmatched searches show an empty state.

## Validation

- Username and password inputs use Zod schemas and React Hook Form.
- Authentication calls are isolated in `src/api/auth.ts`.
- The access token is saved with Expo SecureStore and removed on sign out.
- Search and recipe-category requests are isolated in `src/api/meals.ts`.
- File-based routes are in `src/app/`; `search` is the Smart Search screen.
- Run `npx tsc --noEmit`, `npm test`, and `npm run lint` to check the code.
