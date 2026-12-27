
import { getAuthToken } from "./session.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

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

  const response = await fetch(getApiUrl(path), {
    method,
    credentials,
    headers: requestHeaders,
    body: hasBody
      ? body instanceof FormData || typeof body === "string"
        ? body
        : JSON.stringify(body)
      : undefined
  });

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
