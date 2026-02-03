"use client";

import { UserLayout } from "@/components/Layout/UserLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useGetMeQuery } from "@/store/api/authApi";

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <UserLayout>
        <ProfileContent />
      </UserLayout>
    </ProtectedRoute>
  );
}

function ProfileContent() {
  const { data, isLoading } = useGetMeQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="mt-2 text-sm text-gray-600">Your account information</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
        </div>
      ) : (
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              User Information
            </h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Email</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {data?.user.email || "-"}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Name</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {data?.user.name || "-"}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Role</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {data?.user.role || "-"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
