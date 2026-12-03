# Cravely — Authentication milestone

This first feature milestone adds validated sign-in, simulated account registration, and secure storage for the DummyJSON access token.

## Run

1. Install dependencies with `npm install`.
2. Start Expo with `npm start` and open the project in Expo Go.
3. Use a DummyJSON account to sign in. Demo credentials: `emilys` / `emilyspass`.

Registration uses DummyJSON's simulated `POST /users/add` endpoint, then returns to the sign-in form.

## Validation

- Username and password inputs use Zod schemas and React Hook Form.
- Authentication calls are isolated in `src/api/auth.ts`.
- The access token is saved with Expo SecureStore and removed on sign out.
- Run `npm run typecheck`, `npm test`, and `npm run lint` to check the code.
