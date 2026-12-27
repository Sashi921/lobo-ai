const ACCESS_TOKEN_KEY = "mediflow_access_token";
const REFRESH_TOKEN_KEY = "mediflow_refresh_token";
const USER_KEY = "mediflow_user";

const readJson = (value) => {
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const getSessionUser = () => readJson(localStorage.getItem(USER_KEY));
export const getAuthToken = () => localStorage.getItem(ACCESS_TOKEN_KEY) || "";
export const isAuthenticated = () => Boolean(getAuthToken());

export const setSession = ({ accessToken, refreshToken, user } = {}) => {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const clearSession = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
