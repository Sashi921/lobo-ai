
import { getAuthToken } from "./session.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
)
  .trim()
  .replace(/^["']|["']$/g, "")
  .replace(/\/$/, "");

export const getApiUrl = (path) => {
  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  return `${API_BASE_URL}${normalizedPath}`;
};

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
};

export const request = async (path, options = {}) => {
  const {
    method = "GET",
    body,
    headers = {},
    auth = true,
    credentials = "include"
  } = options;

  const requestHeaders = new Headers(headers);
  const hasBody = body !== undefined && body !== null;

  if (
    hasBody &&
    !(body instanceof FormData) &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const token = auth ? getAuthToken() : "";

  if (token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(getApiUrl(path), {
      method,
      credentials,
      headers: requestHeaders,
      body: hasBody
        ? body instanceof FormData || typeof body === "string"
          ? body
          : JSON.stringify(body)
        : undefined
    });
  } catch (err) {
    const isLocalhostTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(API_BASE_URL);
    const isRemoteSite =
      typeof window !== "undefined" &&
      !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

    if (isRemoteSite && isLocalhostTarget) {
      throw new Error(
        "Backend URL is not configured (VITE_API_BASE_URL is pointing to localhost:8000). Set it in Vercel and redeploy."
      );
    }

    throw new Error(
      `Cannot reach backend (${API_BASE_URL}). Check if the server is running and CORS allows this site.`
    );
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data?.message || data?.error || data?.detail || "Request failed";

    throw new Error(message);
  }

  return data;
};
