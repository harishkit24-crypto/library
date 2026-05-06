import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Library, BookOpen, Users, UserCog, Repeat, Database, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [loading, user, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <Library className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold">LibrarySys</span>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth">Sign in</Link>
          </Button>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium mb-6">
          <Database className="h-3 w-3" /> Powered by a centralized database
        </div>
        <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-foreground max-w-3xl mx-auto">
          Library management, made simple.
        </h1>
        <p className="mt-5 text-lg text-muted-foreground max-w-2xl mx-auto">
          Track books, members, staff and circulation in one place. Reduce paperwork,
          eliminate redundancy, and keep records accurate.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/auth">
              Get started <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-4">
        {[
          { icon: BookOpen, title: "Book Management", desc: "Catalog, update, and track every title and copy." },
          { icon: Users, title: "Member Management", desc: "Maintain member records, contact details, history." },
          { icon: Repeat, title: "Issue & Return", desc: "Loan books, track due dates, manage returns." },
          { icon: UserCog, title: "Staff Management", desc: "Manage librarians and assign responsibilities." },
          { icon: Database, title: "Centralized Database", desc: "Normalized SQL schema with referential integrity." },
          { icon: Library, title: "Real-time Insights", desc: "Live dashboard of available, issued and overdue books." },
        ].map((f) => (
          <div key={f.title} className="p-6 rounded-xl border border-border bg-card">
            <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center mb-4">
              <f.icon className="h-5 w-5 text-accent-foreground" />
            </div>
            <h3 className="font-semibold mb-1">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-6 text-xs text-muted-foreground text-center">
          K. Ramakrishnan College of Technology — Library Management System Project
        </div>
      </footer>
    </div>
  );
}
