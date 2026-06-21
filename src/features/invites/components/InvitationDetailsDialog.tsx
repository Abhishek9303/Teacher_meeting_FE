import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Invite } from "@/services/api";
import { InvitationStatusBadge } from "./InvitationStatusBadge";
import { format } from "date-fns";

interface InvitationDetailsDialogProps {
  invite: Invite | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvitationDetailsDialog({ invite, open, onOpenChange }: InvitationDetailsDialogProps) {
  if (!invite) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Invitation Details</DialogTitle>
          <DialogDescription>
            Detailed information about the sent invitation.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-3 gap-2 items-center">
            <span className="text-sm font-semibold text-muted-foreground">Student Name:</span>
            <span className="col-span-2 text-sm">{invite.studentName}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 items-center">
            <span className="text-sm font-semibold text-muted-foreground">Email:</span>
            <span className="col-span-2 text-sm">{invite.studentEmail}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 items-center">
            <span className="text-sm font-semibold text-muted-foreground">Status:</span>
            <div className="col-span-2">
              <InvitationStatusBadge status={invite.status} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 items-center">
            <span className="text-sm font-semibold text-muted-foreground">Sent At:</span>
            <span className="col-span-2 text-sm">
              {format(new Date(invite.createdAt), "PPP p")}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 items-center">
            <span className="text-sm font-semibold text-muted-foreground">Expires At:</span>
            <span className="col-span-2 text-sm">
              {format(new Date(invite.expiresAt), "PPP p")}
            </span>
          </div>
          {invite.acceptedAt && (
            <div className="grid grid-cols-3 gap-2 items-center">
              <span className="text-sm font-semibold text-muted-foreground">Accepted At:</span>
              <span className="col-span-2 text-sm">
                {format(new Date(invite.acceptedAt), "PPP p")}
              </span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
