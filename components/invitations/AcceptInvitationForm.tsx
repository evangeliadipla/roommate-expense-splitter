"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { acceptInvitationAction } from "@/actions/invitations";

interface AcceptInvitationFormProps {
  token: string;
}

export default function AcceptInvitationForm({ token }: AcceptInvitationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const res = await acceptInvitationAction(token);

    setIsLoading(false);

    if (res && res.error) {
      setError(res.error);
    }
  };

  return (
    <form onSubmit={handleAccept} className="w-full space-y-4">
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl border border-transparent text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-55 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-600/10 hover:scale-[1.01]"
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin h-5 w-5 mr-2" />
            <span>Accepting...</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="h-5 w-5 mr-2" />
            <span>Accept Invitation & Join</span>
          </>
        )}
      </button>
    </form>
  );
}
