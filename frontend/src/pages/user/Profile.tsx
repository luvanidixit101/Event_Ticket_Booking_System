import React from "react";
import { Shield, Mail, Calendar, User as UserIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { formatDateTime } from "../../utils/formatters";

const Profile: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Profile</h1>
        <p className="text-sm text-zinc-400">Your account information and access role.</p>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-[#14161d] p-6">
        <div className="flex items-center gap-4 border-b border-zinc-800 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-600/15 text-rose-500">
            <UserIcon className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-600/15 px-2.5 py-0.5 text-xs font-semibold text-rose-400">
              <Shield className="h-3 w-3" />
              {user.role}
            </span>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-800 bg-[#0d0e12] p-4">
            <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
              <Mail className="h-3.5 w-3.5" />
              Email Address
            </dt>
            <dd className="mt-1 text-sm font-semibold text-white">{user.email}</dd>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#0d0e12] p-4">
            <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
              <Calendar className="h-3.5 w-3.5" />
              Member Since
            </dt>
            <dd className="mt-1 text-sm font-semibold text-white">{formatDateTime(user.created_at)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export default Profile;
