import Link from "next/link";
import { LogIn, UserPlus, AlertCircle, ArrowLeft, Home } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getInvitationPreviewByToken } from "@/lib/queries/invitations";
import { getCurrentUserHousehold } from "@/lib/queries/households";
import AcceptInvitationForm from "@/components/invitations/AcceptInvitationForm";
import { invitationTokenSchema } from "@/lib/validations/invitations";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;

  const isValidFormat = invitationTokenSchema.safeParse(token).success;

  if (!isValidFormat) {
    return (
      <div className="flex-1 flex flex-col justify-center min-h-screen bg-slate-900 text-slate-100 px-4 py-12 sm:px-6 lg:px-8 relative font-sans">
        <div className="absolute inset-0 bg-radial-center from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />
        <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center space-y-6">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Invalid Invitation</h2>
          <p className="text-slate-400 text-sm">
            This invitation link is malformed or invalid. Please check the URL and try again.
          </p>
          <div className="pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Visitor is NOT authenticated
  if (!user) {
    const nextPath = `/invite/${token}`;

    return (
      <div className="flex-1 flex flex-col justify-center min-h-screen bg-slate-900 text-slate-100 px-4 py-12 sm:px-6 lg:px-8 relative font-sans">
        <div className="absolute inset-0 bg-radial-center from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />
        <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center space-y-6">
          <div className="flex justify-center mb-2">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-indigo-500/20">
              ÷
            </div>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Join a Household Space
          </h2>

          <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
            You have been invited to join a roommate space on SplitShare. Log in or create an account to view and accept this invitation.
          </p>

          <div className="bg-slate-950/80 border border-slate-800/80 p-6 rounded-2xl shadow-xl space-y-4 max-w-sm mx-auto backdrop-blur-xl">
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10"
            >
              <LogIn className="h-4 w-4 mr-2" />
              <span>Log In to Accept</span>
            </Link>

            <Link
              href={`/signup?next=${encodeURIComponent(nextPath)}`}
              className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-bold text-slate-300 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white transition-all"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              <span>Sign Up & Join</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Visitor IS authenticated
  const preview = await getInvitationPreviewByToken(token);
  const userHousehold =
    preview.status === "pending" ? await getCurrentUserHousehold() : null;

  let description = "";
  let errorState = true;

  if (preview.status === "invalid") {
    description = "This invitation is invalid or does not exist.";
  } else if (preview.status === "expired") {
    description = "This invitation has expired. Please ask the household owner to send a new invitation link.";
  } else if (preview.status === "revoked") {
    description = "This invitation has been revoked by the household owner.";
  } else if (preview.status === "accepted") {
    description = "This invitation has already been accepted and cannot be reused.";
  } else if (preview.status === "email_mismatch") {
    description = "This invitation is for a different email address. Please sign out and sign in with the correct account.";
  } else if (userHousehold) {
    description = "You already belong to a household. You cannot join another household space.";
  } else if (preview.status === "pending") {
    errorState = false;
  }

  if (errorState) {
    return (
      <div className="flex-1 flex flex-col justify-center min-h-screen bg-slate-900 text-slate-100 px-4 py-12 sm:px-6 lg:px-8 relative font-sans">
        <div className="absolute inset-0 bg-radial-center from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />
        <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center space-y-6">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Invitation Error</h2>
          <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
            {description}
          </p>
          <div className="pt-4 flex justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Go to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Pending and matching invitation ready to accept!
  const householdName =
    preview.status === "pending" ? preview.household_name : "the household";

  return (
    <div className="flex-1 flex flex-col justify-center min-h-screen bg-slate-900 text-slate-100 px-4 py-12 sm:px-6 lg:px-8 relative font-sans">
      <div className="absolute inset-0 bg-radial-center from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Home className="h-6 w-6" />
          </div>
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-white">
          Invitation Received
        </h2>

        <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
          You&apos;ve been invited to join the household <strong className="text-indigo-400">{householdName}</strong> on SplitShare.
        </p>

        <div className="bg-slate-950/80 border border-slate-800/80 p-8 px-6 shadow-xl rounded-2xl max-w-sm mx-auto backdrop-blur-xl">
          <AcceptInvitationForm token={token} />
        </div>
      </div>
    </div>
  );
}
