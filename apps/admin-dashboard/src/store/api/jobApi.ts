import { baseApi } from "./baseApi";

export type JobStatus = "pending" | "active" | "completed" | "failed";
export type JobType = "product-sync" | "order-processing" | "report-generation";

export interface Job {
  _id: string;
  jobId: string;
  type: JobType;
  status: JobStatus;
  progress?: number;
  result?: any;
  error?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobsResponse {
  jobs: Job[];
}

export interface JobResponse {
  job: Job;
}

export interface JobSummary {
  counts: {
    pending: number;
    active: number;
    completed: number;
    failed: number;
    total: number;
  };
  recent: Job[];
}

export interface TriggerJobResponse {
  jobId: string;
  status: string;
}

/**
 * Job API slice
 */
export const jobApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getJobs: builder.query<
      JobsResponse,
      { status?: string; type?: string; limit?: number; skip?: number }
    >({
      query: (params) => ({
        url: "/jobs",
        params,
      }),
      providesTags: ["Job"],
    }),
    getJob: builder.query<JobResponse, string>({
      query: (id) => `/jobs/${id}`,
      providesTags: (result, error, id) => [{ type: "Job", id }],
    }),
    getJobSummary: builder.query<JobSummary, void>({
      query: () => "/jobs/summary",
      providesTags: ["Job"],
    }),
    triggerJob: builder.mutation<TriggerJobResponse, void>({
      query: () => ({
        url: "/jobs/trigger",
        method: "POST",
      }),
      invalidatesTags: ["Job"],
    }),
    retryJob: builder.mutation<TriggerJobResponse, string>({
      query: (id) => ({
        url: `/jobs/${id}/retry`,
        method: "POST",
      }),
      invalidatesTags: ["Job"],
    }),
  }),
});

export const {
  useGetJobsQuery,
  useGetJobQuery,
  useGetJobSummaryQuery,
  useTriggerJobMutation,
  useRetryJobMutation,
} = jobApi;
