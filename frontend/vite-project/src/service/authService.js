import { clearSession, setSession } from "./session.js";
import { request } from "./api.js";

export const loginUser = async (payload) => {
  const data = await request("/api/auth/login", {
    method: "POST",
    body: payload,
    auth: false
  });

  setSession(data);
  return data;
};

export const registerUser = async (payload) => {
  const data = await request("/api/auth/register", {
    method: "POST",
    body: payload,
    auth: false
  });

  setSession(data);
  return data;
};

export const logoutUser = async () => {
  try {
    await request("/api/auth/logout", { method: "POST" });
  } finally {
    clearSession();
  }
};
