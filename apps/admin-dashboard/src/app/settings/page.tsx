"use client";

import { DashboardLayout } from "@/components/Layout/DashboardLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useGetMeQuery } from "@/store/api/authApi";
import {
    useGetCacheStatsQuery,
    useGetSystemStatusQuery,
} from "@/store/api/systemApi";
import { useAppSelector } from "@/store/hooks";

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <SettingsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";
  const { data: userData } = useGetMeQuery();
  const { data: systemStatus, isLoading: systemLoading } =
    useGetSystemStatusQuery(undefined, { skip: !isAdmin });
  const { data: cacheStats, isLoading: cacheLoading } = useGetCacheStatsQuery(
    undefined,
    { skip: !isAdmin }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage your account and system settings
        </p>
      </div>

      {/* User Profile Section */}
      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900">
            User Profile
          </h3>
        </div>
        <div className="px-4 py-5 sm:p-6">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {userData?.user.email || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Name</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {userData?.user.name || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Role</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {userData?.user.role || "-"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Admin/System Status Section */}
      {isAdmin && (
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              System Status
            </h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            {systemLoading ? (
              <div className="text-center py-4">
                <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
              </div>
            ) : (
              <dl className="space-y-6">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Redis Connection
                  </dt>
                  <dd className="mt-1 flex items-center">
                    <span
                      className={`mr-2 h-2 w-2 rounded-full ${
                        systemStatus?.redis.connected
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></span>
                    <span className="text-sm text-gray-900">
                      {systemStatus?.redis.connected ? "Connected" : "Disconnected"}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    MongoDB Connection
                  </dt>
                  <dd className="mt-1 flex items-center">
                    <span
                      className={`mr-2 h-2 w-2 rounded-full ${
                        systemStatus?.mongodb.connected
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></span>
                    <span className="text-sm text-gray-900">
                      {systemStatus?.mongodb.connected
                        ? "Connected"
                        : "Disconnected"}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Queue Health (Product Sync)
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div>
                        <span className="font-medium">Waiting:</span>{" "}
                        {systemStatus?.queue.productSync.waiting || 0}
                      </div>
                      <div>
                        <span className="font-medium">Active:</span>{" "}
                        {systemStatus?.queue.productSync.active || 0}
                      </div>
                      <div>
                        <span className="font-medium">Completed:</span>{" "}
                        {systemStatus?.queue.productSync.completed || 0}
                      </div>
                      <div>
                        <span className="font-medium">Failed:</span>{" "}
                        {systemStatus?.queue.productSync.failed || 0}
                      </div>
                    </div>
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      )}

      {/* Cache Statistics Section */}
      {isAdmin && (
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              Cache Statistics
            </h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            {cacheLoading ? (
              <div className="text-center py-4">
                <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                Cache statistics available in system logs
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
