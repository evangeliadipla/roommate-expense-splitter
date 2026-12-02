import { Users } from "lucide-react";
import Image from "next/image";

interface Member {
  user_id: string;
  role: "owner" | "member";
  full_name: string;
  avatar_url: string | null;
}

interface HouseholdMembersProps {
  members: Member[];
  currentUserId: string;
}

export default function HouseholdMembers({ members, currentUserId }: HouseholdMembersProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
        <Users className="h-5 w-5 text-indigo-400" />
        <span>Roommates Group List</span>
      </h3>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
        {members.map((member) => {
          const isYou = member.user_id === currentUserId;
          const displayRole = member.role === "owner" ? "Owner" : "Member";

          return (
            <div
              key={member.user_id}
              className="p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-600 dark:text-slate-300">
                  {member.avatar_url ? (
                    <Image
                      src={member.avatar_url}
                      alt={member.full_name}
                      width={36}
                      height={36}
                      className="h-full w-full rounded-full object-cover"
                      unoptimized
                    />
                  ) : (
                    member.full_name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {member.full_name}
                    {isYou && <span className="ml-1.5 text-xs text-slate-400 font-medium">(You)</span>}
                  </p>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mt-0.5">
                    {displayRole}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
