export type User = { id: number; username: string; firstName: string; lastName: string; image?: string };
export type LoginResult = { user: User; accessToken: string; refreshToken: string };

export async function login(username: string, password: string): Promise<LoginResult> {
  const response = await fetch('https://dummyjson.com/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 60 }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || 'Login failed. Check your details.');
  return {
    user: { id: payload.id, username: payload.username, firstName: payload.firstName, lastName: payload.lastName, image: payload.image },
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
  };
}

export async function register(firstName: string, lastName: string, username: string, password: string): Promise<void> {
  const response = await fetch('https://dummyjson.com/users/add', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, username, password }),
  });
  if (!response.ok) throw new Error('Could not create the demo account. Try again.');
}
