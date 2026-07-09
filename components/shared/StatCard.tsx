import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  iconColor?: "indigo" | "emerald" | "rose" | "amber" | "slate";
  trend?: {
    value: string;
    label: string;
    isPositive?: boolean;
  };
  className?: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "indigo",
  trend,
  className,
}: StatCardProps) {
  
  const iconColorClasses = {
    indigo: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    slate: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
  };

  return (
    <div className={cn(
      "p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between group",
      className
    )}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {title}
          </p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={cn(
            "p-3 rounded-xl transition-transform duration-200 group-hover:scale-110",
            iconColorClasses[iconColor]
          )}>
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>

      {(description || trend) && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          {trend && (
            <span className={cn(
              "font-semibold px-2 py-0.5 rounded-full text-xs shrink-0",
              trend.isPositive 
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" 
                : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
            )}>
              {trend.value}
            </span>
          )}
          {description && (
            <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
