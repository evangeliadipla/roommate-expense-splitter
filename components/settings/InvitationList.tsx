"use client";

import { useState } from "react";
import { Mail, Calendar, Trash2, Loader2 } from "lucide-react";
import { revokeInvitationAction } from "@/actions/invitations";

interface Invitation {
  id: string;
  invited_email: string;
  status: "pending" | "accepted" | "revoked";
  created_at: string;
  expires_at: string;
}

interface InvitationListProps {
  invitations: Invitation[];
  currentTime: string;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function InvitationList({
  invitations,
  currentTime,
}: InvitationListProps) {
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRevoke = async (id: string) => {
    if (!confirm("Are you sure you want to revoke this invitation? The recipient will no longer be able to use it to join.")) {
      return;
    }

    setRevokingId(id);
    setError(null);

    const res = await revokeInvitationAction(id);

    setRevokingId(null);

    if (res.error) {
      setError(res.error);
    }
  };

  if (!invitations || invitations.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Mail className="h-5 w-5 text-indigo-400" />
        <span>Sent Invitations</span>
      </h3>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="divide-y divide-slate-100 dark:divide-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
        {invitations.map((invite) => {
          const isExpired =
            new Date(invite.expires_at).getTime() <=
            new Date(currentTime).getTime();
          let displayStatus = invite.status as string;

          if (invite.status === "pending" && isExpired) {
            displayStatus = "expired";
          }

          const canRevoke = invite.status === "pending" && !isExpired;

          const statusColors: Record<string, string> = {
            pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
            accepted: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
            revoked: "bg-slate-500/10 text-slate-400 border-slate-500/20",
            expired: "bg-rose-500/10 text-rose-400 border-rose-500/20",
          };

          return (
            <div
              key={invite.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                    {invite.invited_email}
                  </p>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full border ${
                      statusColors[displayStatus] || "bg-slate-500/10 text-slate-400"
                    }`}
                  >
                    {displayStatus}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span>Sent: {formatDate(invite.created_at)}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span>Expires: {formatDate(invite.expires_at)}</span>
                  </span>
                </div>
              </div>

              {canRevoke && (
                <div className="flex items-center justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRevoke(invite.id)}
                    disabled={revokingId === invite.id}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition-all disabled:opacity-60"
                    title="Revoke invitation"
                  >
                    {revokingId === invite.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
