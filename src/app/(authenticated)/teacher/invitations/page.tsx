'use client';

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getInvites, resendInvite, revokeInvite, deleteInvite, Invite } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { InvitationForm } from "@/features/invites/components/InvitationForm";
import { InvitationTable } from "@/features/invites/components/InvitationTable";
import { InvitationDetailsDialog } from "@/features/invites/components/InvitationDetailsDialog";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TeacherInvitationsPage() {
  const queryClient = useQueryClient();
  const [openNew, setOpenNew] = useState(false);
  const [selectedInvite, setSelectedInvite] = useState<Invite | null>(null);
  
  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("ALL");

  const { data: response, isLoading } = useQuery({
    queryKey: ['invites', search, status],
    queryFn: () => getInvites({
      search: search || undefined,
      status: status !== "ALL" ? status : undefined,
    }),
  });

  const resendMutation = useMutation({
    mutationFn: resendInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invites'] });
      toast.success("Invitation resent successfully!");
    },
    onError: (err: import('axios').AxiosError<{ message: string }>) => toast.error(err.response?.data?.message || "Failed to resend.")
  });

  const revokeMutation = useMutation({
    mutationFn: revokeInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invites'] });
      toast.success("Invitation revoked.");
    },
    onError: (err: import('axios').AxiosError<{ message: string }>) => toast.error(err.response?.data?.message || "Failed to revoke.")
  });

  const deleteMutation = useMutation({
    mutationFn: deleteInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invites'] });
      toast.success("Invitation deleted.");
    },
    onError: (err: import('axios').AxiosError<{ message: string }>) => toast.error(err.response?.data?.message || "Failed to delete.")
  });

  const invites = response?.data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invitations</h1>
          <p className="text-muted-foreground mt-1">Manage your student invitations and onboarding status.</p>
        </div>
        <Dialog open={openNew} onOpenChange={setOpenNew}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            New Invite
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Send Invitation</DialogTitle>
              <DialogDescription>
                Invite a new student to join your meetings.
              </DialogDescription>
            </DialogHeader>
            <InvitationForm onSuccess={() => setOpenNew(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 items-center">
        <Input 
          placeholder="Search by name or email..." 
          className="max-w-sm" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select defaultValue={status} onValueChange={(val) => setStatus(val || "ALL")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="ACCEPTED">Accepted</SelectItem>
            <SelectItem value="EXPIRED">Expired</SelectItem>
            <SelectItem value="REVOKED">Revoked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-muted-foreground">Loading invitations...</div>
      ) : (
        <InvitationTable 
          data={invites}
          onViewDetails={setSelectedInvite}
          onResend={(id) => resendMutation.mutate(id)}
          onRevoke={(id) => revokeMutation.mutate(id)}
          onDelete={(id) => deleteMutation.mutate(id)}
        />
      )}

      <InvitationDetailsDialog 
        invite={selectedInvite} 
        open={!!selectedInvite} 
        onOpenChange={(open) => !open && setSelectedInvite(null)} 
      />
    </div>
  );
}
