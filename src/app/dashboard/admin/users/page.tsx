"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { formatDate } from "@/lib/dashboard-api";
import { fetchAdminUsers, updateUserRole, type AdminUser } from "@/lib/admin-api";

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

const ROLE_BADGE_CLASS: Record<string, string> = {
  customer: "bg-sky-100 text-sky-800",
  technician: "bg-indigo-100 text-indigo-800",
  admin: "bg-accent-light text-accent-dark",
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentEmail = session?.user?.email;

  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminUsers()
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load users.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load users</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!users) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading users" aria-busy="true">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  async function handleRoleChange(user: AdminUser, role: string) {
    if (role === user.role) return;
    try {
      const updated = await updateUserRole(user._id, role);
      setUsers((prev) => (prev ? prev.map((u) => (u._id === updated._id ? updated : u)) : prev));
      toast.success(`${updated.name} is now ${ROLE_LABELS[role] ?? role}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the role.");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Users</h1>
      <p className="mt-1.5 text-ink-soft">Manage platform accounts and roles.</p>

      <div className="card mt-6 hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-ink-soft">
              <th className="px-5 py-3.5 font-semibold">Photo</th>
              <th className="px-5 py-3.5 font-semibold">Name</th>
              <th className="px-5 py-3.5 font-semibold">Email</th>
              <th className="px-5 py-3.5 font-semibold">Role</th>
              <th className="px-5 py-3.5 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isSelf = user.email === currentEmail;
              return (
                <tr key={user._id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-4">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
                        {initials(user.name || user.email)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-semibold text-ink">{user.name}</td>
                  <td className="px-5 py-4 text-ink-soft">{user.email}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_CLASS[user.role] ?? "bg-slate-100 text-slate-600"}`}>
                      {ROLE_LABELS[user.role] ?? user.role}
                    </span>
                    <select
                      className="input mt-1.5 w-36 py-1.5 text-xs"
                      value={user.role}
                      onChange={(e) => handleRoleChange(user, e.target.value)}
                      disabled={isSelf}
                      aria-label={`Change role for ${user.name}`}
                    >
                      <option value="customer">customer</option>
                      <option value="technician">technician</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-ink-soft">{formatDate(user.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 space-y-4 md:hidden">
        {users.map((user) => {
          const isSelf = user.email === currentEmail;
          return (
            <article key={user._id} className="card p-4">
              <div className="flex items-center gap-3">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
                    {initials(user.name || user.email)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{user.name}</p>
                  <p className="truncate text-sm text-ink-soft">{user.email}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_CLASS[user.role] ?? "bg-slate-100 text-slate-600"}`}>
                  {ROLE_LABELS[user.role] ?? user.role}
                </span>
                <select
                  className="input py-1.5 text-xs"
                  value={user.role}
                  onChange={(e) => handleRoleChange(user, e.target.value)}
                  disabled={isSelf}
                  aria-label={`Change role for ${user.name}`}
                >
                  <option value="customer">customer</option>
                  <option value="technician">technician</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <p className="mt-2 text-sm text-ink-soft">Joined {formatDate(user.createdAt)}</p>
            </article>
          );
        })}
      </div>

      <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft">
        <Users className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        Your own role cannot be changed.
      </p>
    </div>
  );
}
