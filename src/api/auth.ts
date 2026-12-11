import * as SecureStore from 'expo-secure-store';

export type User = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type LoginResult = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

type LocalAccount = {
  user: User;
  password: string;
};

type LoginResponse = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
  accessToken: string;
  refreshToken: string;
  message?: string;
};

const AUTH_URL = 'https://dummyjson.com/auth/login';
const USERS_URL = 'https://dummyjson.com/users/add';
const LOCAL_ACCOUNT_PREFIX = 'cravely-demo-account-';

function getLocalAccountKey(username: string) {
  return `${LOCAL_ACCOUNT_PREFIX}${username.trim().toLowerCase()}`;
}

export async function login(username: string, password: string): Promise<LoginResult> {
  const normalizedUsername = username.trim();
  const localAccount = await getLocalAccount(normalizedUsername);

  if (localAccount) {
    return loginWithLocalAccount(localAccount, password);
  }

  return loginWithDemoApi(normalizedUsername, password);
}

async function getLocalAccount(username: string): Promise<LocalAccount | null> {
  const storedAccount = await SecureStore.getItemAsync(getLocalAccountKey(username));
  return storedAccount ? (JSON.parse(storedAccount) as LocalAccount) : null;
}

function loginWithLocalAccount(account: LocalAccount, password: string): LoginResult {
  if (account.password !== password) {
    throw new Error('Incorrect password. Check your details and try again.');
  }

  const accessToken = `local-${account.user.id}-${Date.now()}`;
  return {
    user: account.user,
    accessToken,
    refreshToken: accessToken,
  };
}

async function loginWithDemoApi(username: string, password: string): Promise<LoginResult> {
  const response = await fetch(AUTH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 60 }),
  });
  const payload = (await response.json()) as LoginResponse;

  if (!response.ok) {
    throw new Error(payload.message || 'Login failed. Check your details.');
  }

  return {
    user: {
      id: payload.id,
      username: payload.username,
      firstName: payload.firstName,
      lastName: payload.lastName,
      image: payload.image,
    },
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
  };
}

export async function register(
  firstName: string,
  lastName: string,
  username: string,
  password: string,
): Promise<void> {
  const normalizedUsername = username.trim();
  const accountKey = getLocalAccountKey(normalizedUsername);
  const existingAccount = await SecureStore.getItemAsync(accountKey);

  if (existingAccount) {
    throw new Error('That username is already registered on this device. Choose another one.');
  }

  const response = await fetch(USERS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: normalizedUsername,
      password,
    }),
  });
  const responseBody = (await response.json()) as { message?: string };

  if (!response.ok) {
    throw new Error(responseBody.message || 'Could not create the demo account. Try again.');
  }

  const account: LocalAccount = {
    user: {
      id: Date.now(),
      username: normalizedUsername,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    },
    password,
  };

  await SecureStore.setItemAsync(accountKey, JSON.stringify(account));
}
