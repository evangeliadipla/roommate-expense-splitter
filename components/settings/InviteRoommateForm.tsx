"use client";

import { useState } from "react";
import { UserPlus, Copy, Check, Info, Loader2 } from "lucide-react";
import { createInvitationAction } from "@/actions/invitations";

export default function InviteRoommateForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<{ token: string; email: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    setError("");
    setSuccessData(null);

    const res = await createInvitationAction({ email });

    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.success && res.data) {
      setSuccessData(res.data);
      setEmail("");
    }
  };

  const handleCopyLink = async () => {
    if (!successData) return;

    const inviteLink = `${window.location.origin}/invite/${successData.token}`;

    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the link. Please copy it manually from the field below.");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <UserPlus className="h-5 w-5 text-indigo-400" />
        <span>Invite Roommate</span>
      </h3>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
          {error}
        </div>
      )}

      {successData ? (
        <div className="p-5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 space-y-4">
          <div className="flex gap-2.5 items-start">
            <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-white">Invitation Created Successfully!</p>
              <p>
                An invite link has been generated for <strong className="text-indigo-300">{successData.email}</strong>.
              </p>
              <p className="text-rose-400/90 font-medium">
                Important: No email was sent automatically. You must copy the link below and share it manually. For security, this link cannot be shown again.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-4 font-mono text-xs text-white">
            <span className="truncate">{`/invite/${successData.token}`}</span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="p-2 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white border border-transparent hover:border-slate-800 transition-all shrink-0"
              title="Copy invite link"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          {copied && (
            <p className="text-[11px] text-emerald-400 font-bold text-center">
              Invite link copied to clipboard!
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setSuccessData(null);
              setCopied(false);
            }}
            className="w-full text-center py-2 text-xs text-slate-400 hover:text-white font-bold border border-slate-800 rounded-lg hover:bg-slate-800 transition-all"
          >
            Create Another Invitation
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Invite a roommate by entering their email address. They will be able to join this household space after authenticating.
          </p>

          <div className="flex gap-2">
            <input
              type="email"
              required
              placeholder="roommate@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/10 flex items-center gap-1.5 transition-all shrink-0 disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4.5 w-4.5" />
              )}
              <span className="hidden sm:inline">Invite</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
