# AI tools used

I used ChatGPT/Codex to work through the assignment requirements, implement and refactor parts of the app, and run TypeScript, lint, and Jest checks. I gave the app's feature and design requirements and provided phone screenshot feedback. I used ImageGen to make the Cravely logo assets.

## Example of a change

The first search version made the recipe API request directly from the screen. After comparing it with the assignment's state-management requirement, I asked for the request to move into `src/api/meals.ts` and for Redux Toolkit thunks and slices to handle results, loading, and errors. This keeps API code, state, and UI separate and lets old requests be cancelled.

The first registration version only saved an account on the phone. I asked for it to call DummyJSON's simulated `POST /users/add` endpoint, as the assignment requires. Since DummyJSON does not keep that new user on its server, the app also saves the demo credentials in SecureStore so that account can sign in again on the same phone.

I chose an ID-based recipe-details route: the screen receives a recipe ID and fetches its own data. I also chose a small Reanimated spring animation for the favourite button.
