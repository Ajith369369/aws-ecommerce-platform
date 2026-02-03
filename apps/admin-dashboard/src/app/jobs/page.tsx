"use client";

import { DashboardLayout } from "@/components/Layout/DashboardLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import {
    useGetJobsQuery,
    useRetryJobMutation,
    useTriggerJobMutation,
} from "@/store/api/jobApi";
import { useAppSelector } from "@/store/hooks";
import { format } from "date-fns";
import { useEffect, useState } from "react";

export default function JobsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <JobsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function JobsContent() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";

  const { data, isLoading, refetch } = useGetJobsQuery({
    status: statusFilter || undefined,
    limit: 50,
  });

  const [triggerJob, { isLoading: isTriggering }] = useTriggerJobMutation();
  const [retryJob, { isLoading: isRetrying }] = useRetryJobMutation();

  const handleTriggerJob = async () => {
    try {
      await triggerJob().unwrap();
      refetch();
    } catch (error) {
      console.error("Failed to trigger job:", error);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    try {
      await retryJob(jobId).unwrap();
      refetch();
    } catch (error) {
      console.error("Failed to retry job:", error);
    }
  };

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 5000);
    return () => clearInterval(interval);
  }, [refetch]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Jobs</h1>
          <p className="mt-2 text-sm text-gray-600">
            Monitor background job queue status
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
          {isAdmin && (
            <button
              onClick={handleTriggerJob}
              disabled={isTriggering}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isTriggering ? "Triggering..." : "Sync Products"}
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
          <p className="mt-4 text-sm text-gray-500">Loading jobs...</p>
        </div>
      ) : !data?.jobs || data.jobs.length === 0 ? (
        <div className="rounded-lg bg-white px-4 py-12 text-center shadow">
          <p className="text-sm text-gray-500">No jobs found</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {data.jobs.map((job) => (
                <tr key={job._id}>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    {job.type}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <span
                      className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                        job.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : job.status === "failed"
                          ? "bg-red-100 text-red-800"
                          : job.status === "active"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {job.progress !== undefined ? (
                      <div className="flex items-center">
                        <div className="mr-2 h-2 w-32 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-blue-600"
                            style={{ width: `${job.progress}%` }}
                          ></div>
                        </div>
                        <span>{job.progress}%</span>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {format(new Date(job.createdAt), "PPp")}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {job.status === "failed" && isAdmin && (
                      <button
                        onClick={() => handleRetryJob(job.jobId)}
                        disabled={isRetrying}
                        className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                      >
                        Retry
                      </button>
                    )}
                    {job.error && (
                      <span className="text-red-600" title={job.error}>
                        Error
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
