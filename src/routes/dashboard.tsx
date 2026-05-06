import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Users, UserCog, Repeat, AlertTriangle } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  ),
});

function Dashboard() {
  const [stats, setStats] = useState({ books: 0, members: 0, staff: 0, issued: 0, overdue: 0 });

  useEffect(() => {
    (async () => {
      const [b, m, s, i, o] = await Promise.all([
        supabase.from("books").select("*", { count: "exact", head: true }),
        supabase.from("members").select("*", { count: "exact", head: true }),
        supabase.from("staff").select("*", { count: "exact", head: true }),
        supabase.from("loans").select("*", { count: "exact", head: true }).eq("status", "issued"),
        supabase.from("loans").select("*", { count: "exact", head: true }).eq("status", "issued").lt("due_at", new Date().toISOString()),
      ]);
      setStats({
        books: b.count ?? 0,
        members: m.count ?? 0,
        staff: s.count ?? 0,
        issued: i.count ?? 0,
        overdue: o.count ?? 0,
      });
    })();
  }, []);

  const cards = [
    { label: "Books", value: stats.books, icon: BookOpen },
    { label: "Members", value: stats.members, icon: Users },
    { label: "Staff", value: stats.staff, icon: UserCog },
    { label: "Currently Issued", value: stats.issued, icon: Repeat },
    { label: "Overdue", value: stats.overdue, icon: AlertTriangle },
  ];

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <p className="text-muted-foreground mt-1">Live overview of library activity.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{c.label}</span>
              <c.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-semibold mt-3">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}