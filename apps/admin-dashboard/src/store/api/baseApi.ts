import { API_URL } from "@/lib/api";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

/**
 * Base API slice with RTK Query
 * Handles authentication, error handling, and base configuration
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    credentials: "include", // Include cookies for refresh tokens
    prepareHeaders: (headers, { getState }) => {
      // Get access token from Redux state
      const state = getState() as RootState;
      const token = state.auth?.accessToken;

      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),
  tagTypes: ["User", "Product", "Job", "System"],
  endpoints: () => ({}),
});
