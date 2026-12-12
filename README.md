# Cravely - Food discovery

Cravely is a cross-platform recipe discovery app built with Expo, React Native, and TypeScript. Sign in with a DummyJSON demo account or create a device-local demo account, search TheMealDB recipes, view recipe details, and keep favourites saved between app launches.

## Run the app

1. Install dependencies: `npm install`.
2. Start Expo: `npx expo start`.
3. Open the QR code with Expo Go on your phone.
4. Sign in with the DummyJSON demo account `emilys` / `emilyspass`, or create an account in the app.

Registration sends the required simulated `POST /users/add` request to DummyJSON, then stores the demo credentials on the current device with Expo SecureStore. This lets the new username and password work after restarting the app. DummyJSON does not persist the simulated user as a real server account; the app uses the local demo record for later login. The sample account login is checked by DummyJSON.

## Features

- Login and registration forms validated with React Hook Form and Zod.
- Show/hide password controls on both forms.
- SecureStore token storage, cleared on sign out.
- Account tab with the signed-in user's profile and sign-out control.
- Debounced recipe search with category chips and loading, error, retry, and empty states.
- Home and Smart Search category filters include **All**; Home loads recipes across every API category when selected.
- Recipe details loaded by recipe ID, including ingredients and cooking instructions.
- Save or remove recipes from Discover, Details, and Favourites.
- Favourites persist across app restarts using AsyncStorage.
- A Reanimated heart scale animation plays when saving or removing a favourite from recipe cards or details.
- Recipe Details always provides a recipe source and a YouTube link, with useful fallbacks when the API has no link for a meal.
- Warm orange branding with shared theme tokens and accessible touch targets.

## Architecture

| Area | Implementation |
| --- | --- |
| Navigation | Expo Router; `/` is the auth screen, bottom tabs are Home, Search, Saved, and You, and `/recipe/[id]` is the details route. |
| API and credentials | `src/api/auth.ts` handles DummyJSON login and simulated registration, plus device-local demo account login; `src/api/meals.ts` contains TheMealDB requests. |
| State | Redux Toolkit feature slices hold the signed-in user, search results, recipe details, and favourites. `createAsyncThunk` handles recipe requests. |
| Persistence | Expo SecureStore stores tokens and device-local demo credentials; AsyncStorage restores favourites. |
| Validation | Zod schemas are connected to React Hook Form. Reusable auth fields and submit controls live in `src/features/auth/`. |
| UI | Screens and components live under `src/features`; shared colors, spacing, typography, and radii live in `src/theme.ts`. |
| Tests | Jest tests cover validation, favourites, Smart Search, and async loading states. |

## Key decisions

1. I use Redux Toolkit async thunks for recipe requests so loading, errors, and results stay in Redux, and screens can cancel outdated requests.
2. I pass only a recipe ID to the details route. That screen fetches its own data, which keeps navigation params small and supports direct links.
3. I send registrations to DummyJSON because the assignment asks us to use it. Its add-user endpoint is simulated, so after it succeeds I save the demo credentials in SecureStore on this phone; that lets the same account sign in later on this device. Favourites are ordinary app data, so I use AsyncStorage for them.
4. I wait 400 ms after search text changes before requesting results. Category chips still apply immediately, and outdated requests are cancelled.
5. I keep API functions, Redux feature state, and UI screens in separate modules so each part can be reviewed and tested independently.
6. I use Reanimated for a short favourite-button spring animation. The heart shrinks and springs back when tapped, while the favourite state updates immediately.

## Screenshots

Phone captures from the app are included below. The Details screen still needs a screenshot captured from the running app.

<table>
  <tr>
    <td align="center" width="50%"><strong>Login</strong><br/><img src="docs/screenshots/login.png" alt="Cravely login screen" width="230" /></td>
    <td align="center" width="50%"><strong>Registration</strong><br/><img src="docs/screenshots/registration.jpg" alt="Cravely account registration screen" width="230" /></td>
  </tr>
  <tr>
    <td align="center" width="50%"><strong>Home: All recipes</strong><br/><img src="docs/screenshots/home-all.png" alt="Home screen with All recipes selected" width="230" /></td>
    <td align="center" width="50%"><strong>Home: category selection</strong><br/><img src="docs/screenshots/home-category.png" alt="Home screen with a recipe category selected" width="230" /></td>
  </tr>
  <tr>
    <td align="center" width="50%"><strong>Smart Search and recent searches</strong><br/><img src="docs/screenshots/smart-search.png" alt="Smart Search with recent searches" width="230" /></td>
    <td align="center" width="50%"><strong>Favourites</strong><br/><img src="docs/screenshots/favourites.png" alt="Saved recipes screen" width="230" /></td>
  </tr>
  <tr>
    <td align="center" width="50%"><strong>Profile</strong><br/><img src="docs/screenshots/profile.jpg" alt="Cravely account profile screen" width="230" /></td>
    <td align="center" width="50%"><strong>Settings: dark mode</strong><br/><img src="docs/screenshots/settings-dark.png" alt="Dark mode settings screen" width="230" /></td>
  </tr>
</table>

## Demo video

The assignment also needs a narrated video of at most 3 minutes. Use the [demo outline](docs/demo-video-outline.md) to record the app flow and code walkthrough; the video itself still needs to be recorded and attached to the repository submission.

## Checks

```sh
npx tsc --noEmit
npx expo lint
npm test -- --runInBand
```

## AI tools

See [AI_USAGE.md](AI_USAGE.md) for the tools used and an example of an AI-assisted change that was reviewed against the assignment requirements.
