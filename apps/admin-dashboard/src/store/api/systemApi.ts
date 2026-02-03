import { baseApi } from "./baseApi";

export interface SystemStatus {
  redis: {
    connected: boolean;
    info: string | null;
  };
  mongodb: {
    connected: boolean;
    readyState: number;
  };
  queue: {
    productSync: {
      waiting: number;
      active: number;
      completed: number;
      failed: number;
    };
  };
}

export interface CacheStats {
  stats: Record<string, any>;
  keyspace: string;
}

/**
 * System API slice
 */
export const systemApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSystemStatus: builder.query<SystemStatus, void>({
      query: () => "/system/status",
      providesTags: ["System"],
    }),
    getCacheStats: builder.query<CacheStats, void>({
      query: () => "/system/cache/stats",
      providesTags: ["System"],
    }),
  }),
});

export const { useGetSystemStatusQuery, useGetCacheStatsQuery } = systemApi;
