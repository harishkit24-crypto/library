import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Check } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/loans")({
  component: () => (
    <RequireAuth>
      <LoansPage />
    </RequireAuth>
  ),
});

type LoanRow = {
  id: string;
  issued_at: string;
  due_at: string;
  returned_at: string | null;
  status: "issued" | "returned" | "overdue";
  books: { title: string } | null;
  members: { full_name: string } | null;
};

function LoansPage() {
  const [rows, setRows] = useState<LoanRow[]>([]);
  const [books, setBooks] = useState<{ id: string; title: string; available_copies: number }[]>([]);
  const [members, setMembers] = useState<{ id: string; full_name: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ book_id: "", member_id: "", days: 14 });

  async function load() {
    const { data, error } = await supabase
      .from("loans")
      .select("id, issued_at, due_at, returned_at, status, books(title), members(full_name)")
      .order("issued_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows((data as unknown as LoanRow[]) ?? []);

    const [b, m] = await Promise.all([
      supabase.from("books").select("id, title, available_copies").gt("available_copies", 0).order("title"),
      supabase.from("members").select("id, full_name").order("full_name"),
    ]);
    setBooks(b.data ?? []);
    setMembers(m.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function issue(e: React.FormEvent) {
    e.preventDefault();
    if (!form.book_id || !form.member_id) return toast.error("Select book and member");
    const due = new Date(); due.setDate(due.getDate() + form.days);
    const { error } = await supabase.from("loans").insert({
      book_id: form.book_id, member_id: form.member_id, due_at: due.toISOString(), status: "issued",
    });
    if (error) toast.error(error.message);
    else { toast.success("Issued"); setOpen(false); setForm({ book_id: "", member_id: "", days: 14 }); load(); }
  }

  async function returnBook(id: string) {
    const { error } = await supabase.from("loans").update({ status: "returned", returned_at: new Date().toISOString() }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Returned"); load(); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Issue & Return</h1>
          <p className="text-muted-foreground mt-1">Track book loans and returns.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Issue book</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Issue a book</DialogTitle></DialogHeader>
            <form onSubmit={issue} className="space-y-4">
              <div className="space-y-2">
                <Label>Book</Label>
                <Select value={form.book_id} onValueChange={(v) => setForm({ ...form, book_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select a book" /></SelectTrigger>
                  <SelectContent>
                    {books.map((b) => (
                      <SelectItem key={b.id} value={b.id}>{b.title} ({b.available_copies})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Member</Label>
                <Select value={form.member_id} onValueChange={(v) => setForm({ ...form, member_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select a member" /></SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Loan period (days)</Label><Input type="number" min={1} value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} /></div>
              <Button type="submit" className="w-full">Issue</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Book</TableHead><TableHead>Member</TableHead>
            <TableHead>Issued</TableHead><TableHead>Due</TableHead>
            <TableHead>Status</TableHead><TableHead className="w-32"></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-10">No loans yet.</TableCell></TableRow>
            ) : rows.map((r) => {
              const overdue = r.status === "issued" && new Date(r.due_at) < new Date();
              return (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.books?.title ?? "—"}</TableCell>
                  <TableCell>{r.members?.full_name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(r.issued_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(r.due_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {r.status === "returned" ? (
                      <Badge variant="secondary">Returned</Badge>
                    ) : overdue ? (
                      <Badge variant="destructive">Overdue</Badge>
                    ) : (
                      <Badge>Issued</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {r.status === "issued" && (
                      <Button size="sm" variant="outline" onClick={() => returnBook(r.id)}>
                        <Check className="h-4 w-4 mr-1" /> Return
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}