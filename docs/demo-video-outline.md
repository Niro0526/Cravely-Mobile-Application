# Cravely demo video outline

Keep the narrated recording under 3 minutes. Use your own voice and explain the code in your own words.

## App flow (about 1 minute)

1. Sign in with the DummyJSON demo account.
2. Point out the signed-in name, Discover cards, and category filters.
3. Type a recipe name and show that results wait briefly before updating.
4. Open a recipe, scroll through its ingredients and instructions, then save it.
5. Open Saved and show the recipe. If possible, close and reopen the app to show it remains saved.

## Code walkthrough (about 2 minutes)

1. Show `src/app/` and explain how Expo Router opens the auth page, tabs, and ID-based recipe route.
2. Show `src/api/` and explain the DummyJSON and TheMealDB calls.
3. Show the auth, search, recipe, and favourites Redux slices. Explain that async thunks hold request loading/error/result state, while AsyncStorage restores favourites and SecureStore holds the token.
4. Show the validation schemas and the Jest tests, then briefly explain the 400 ms debounced search.

## Before recording

- Confirm the app is running from the final commit on `main`.
- Capture the five required app screenshots from the phone and add them under `docs/screenshots/`.
- Avoid showing passwords, tokens, or private account data in the recording.
