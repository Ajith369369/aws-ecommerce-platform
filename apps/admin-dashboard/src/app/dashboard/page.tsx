"use client";

import { DashboardLayout } from "@/components/Layout/DashboardLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useGetJobSummaryQuery } from "@/store/api/jobApi";
import { useGetProductsQuery } from "@/store/api/productApi";
import { format } from "date-fns";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <DashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { data: jobSummary, isLoading: jobsLoading } = useGetJobSummaryQuery();
  const { data: productsData, isLoading: productsLoading } = useGetProductsQuery({
    limit: 5,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Overview of your e-commerce platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
          <dt className="truncate text-sm font-medium text-gray-500">
            Total Products
          </dt>
          <dd className="mt-1 text-3xl font-semibold text-gray-900">
            {productsLoading ? "..." : productsData?.products.length || 0}
          </dd>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
          <dt className="truncate text-sm font-medium text-gray-500">
            Active Jobs
          </dt>
          <dd className="mt-1 text-3xl font-semibold text-gray-900">
            {jobsLoading ? "..." : jobSummary?.counts.active || 0}
          </dd>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
          <dt className="truncate text-sm font-medium text-gray-500">
            Completed Jobs
          </dt>
          <dd className="mt-1 text-3xl font-semibold text-gray-900">
            {jobsLoading ? "..." : jobSummary?.counts.completed || 0}
          </dd>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
          <dt className="truncate text-sm font-medium text-gray-500">
            Failed Jobs
          </dt>
          <dd className="mt-1 text-3xl font-semibold text-red-600">
            {jobsLoading ? "..." : jobSummary?.counts.failed || 0}
          </dd>
        </div>
      </div>

      {/* Jobs Widget */}
      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              Recent Jobs
            </h3>
            <Link
              href="/jobs"
              className="text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              View all
            </Link>
          </div>
        </div>
        <div className="px-4 py-5 sm:p-6">
          {jobsLoading ? (
            <div className="text-center py-4">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
            </div>
          ) : jobSummary?.recent && jobSummary.recent.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {jobSummary.recent.map((job) => (
                <li key={job._id} className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {job.type}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(job.createdAt), "PPp")}
                      </p>
                    </div>
                    <div className="ml-4">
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
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No recent jobs</p>
          )}
        </div>
      </div>
    </div>
  );
}
