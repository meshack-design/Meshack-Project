import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAllMembers } from "@/hooks/useAdmin";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, eachDayOfInterval, startOfDay, getDay } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const useAllTransactions = () => {
  return useQuery({
    queryKey: ["allTransactions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_transactions")
        .select("created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
};

const WEEKS = 26; // ~6 months
const DAYS = WEEKS * 7;
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

const intensityClass = (count: number, max: number): string => {
  if (count === 0) return "bg-muted";
  const ratio = count / max;
  if (ratio <= 0.25) return "bg-primary/20";
  if (ratio <= 0.5) return "bg-primary/40";
  if (ratio <= 0.75) return "bg-primary/70";
  return "bg-primary";
};

const ActivityHeatmap = () => {
  const { data: members, isLoading: membersLoading } = useAllMembers();
  const { data: transactions, isLoading: txLoading } = useAllTransactions();

  const { dayMap, maxCount, days } = useMemo(() => {
    const end = startOfDay(new Date());
    const start = subDays(end, DAYS - 1);
    const allDays = eachDayOfInterval({ start, end });

    const map: Record<string, number> = {};
    allDays.forEach((d) => {
      map[format(d, "yyyy-MM-dd")] = 0;
    });

    members?.forEach((m) => {
      const key = format(startOfDay(new Date(m.created_at)), "yyyy-MM-dd");
      if (map[key] !== undefined) map[key]++;
    });

    transactions?.forEach((t) => {
      const key = format(startOfDay(new Date(t.created_at)), "yyyy-MM-dd");
      if (map[key] !== undefined) map[key]++;
    });

    let mx = 1;
    Object.values(map).forEach((v) => {
      if (v > mx) mx = v;
    });

    return { dayMap: map, maxCount: mx, days: allDays };
  }, [members, transactions]);

  // Organize days into columns (weeks) for the grid
  const weeks = useMemo(() => {
    const result: (typeof days[0] | null)[][] = [];
    let currentWeek: (typeof days[0] | null)[] = [];

    // Pad the first week so columns align to Sunday
    const firstDayOfWeek = getDay(days[0]);
    for (let i = 0; i < firstDayOfWeek; i++) {
      currentWeek.push(null);
    }

    days.forEach((day) => {
      if (currentWeek.length === 7) {
        result.push(currentWeek);
        currentWeek = [];
      }
      currentWeek.push(day);
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      result.push(currentWeek);
    }

    return result;
  }, [days]);

  const isLoading = membersLoading || txLoading;

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Member Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  const totalActivity = Object.values(dayMap).reduce((s, v) => s + v, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Member Activity
          <span className="ml-auto text-xs font-normal text-muted-foreground">
            {totalActivity} events in {WEEKS} weeks
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-1">
          {/* Day labels */}
          <div className="flex flex-col gap-[3px] mr-1 pt-5">
            {DAY_LABELS.map((label, i) => (
              <div key={i} className="h-3 text-[10px] leading-3 text-muted-foreground">
                {label}
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          <div className="flex gap-[3px] overflow-x-auto flex-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {/* Month label on first row if it's a new month */}
                <div className="h-4 text-[10px] text-muted-foreground leading-4">
                  {week.find((d, di) => d && di === 0)
                    ? (() => {
                        const firstDay = week.find((d) => d !== null);
                        if (!firstDay) return "";
                        const dayNum = firstDay.getDate();
                        return dayNum <= 7 ? format(firstDay, "MMM") : "";
                      })()
                    : ""}
                </div>
                {week.map((day, di) => {
                  if (!day) {
                    return <div key={di} className="w-3 h-3" />;
                  }
                  const key = format(day, "yyyy-MM-dd");
                  const count = dayMap[key] ?? 0;
                  return (
                    <Tooltip key={di}>
                      <TooltipTrigger asChild>
                        <div
                          className={`w-3 h-3 rounded-sm cursor-pointer transition-colors ${intensityClass(count, maxCount)}`}
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="text-xs">
                        <p className="font-medium">{count} event{count !== 1 ? "s" : ""}</p>
                        <p className="text-muted-foreground">{format(day, "MMM d, yyyy")}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-end gap-1 mt-3 text-[10px] text-muted-foreground">
          <span>Less</span>
          <div className="w-3 h-3 rounded-sm bg-muted" />
          <div className="w-3 h-3 rounded-sm bg-primary/20" />
          <div className="w-3 h-3 rounded-sm bg-primary/40" />
          <div className="w-3 h-3 rounded-sm bg-primary/70" />
          <div className="w-3 h-3 rounded-sm bg-primary" />
          <span>More</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityHeatmap;
