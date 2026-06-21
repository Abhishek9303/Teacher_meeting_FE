import { DataTable } from "@/components/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Invite, InviteStatus } from "@/services/api";
import { format } from "date-fns";
import { InvitationStatusBadge } from "./InvitationStatusBadge";
import { Button } from "@/components/ui/button";
import { Eye, Mail, Trash, Ban } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";

interface InvitationTableProps {
  data: Invite[];
  onViewDetails: (invite: Invite) => void;
  onResend: (id: string) => void;
  onRevoke: (id: string) => void;
  onDelete: (id: string) => void;
}

export function InvitationTable({ data, onViewDetails, onResend, onRevoke, onDelete }: InvitationTableProps) {
  const columns: ColumnDef<Invite>[] = [
    {
      accessorKey: "studentName",
      header: "Student",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-primary cursor-pointer hover:underline" onClick={() => onViewDetails(row.original)}>
            {row.original.studentName}
          </div>
          <div className="text-xs text-muted-foreground">{row.original.studentEmail}</div>
        </div>
      )
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <InvitationStatusBadge status={row.getValue("status") as InviteStatus} />
    },
    {
      accessorKey: "createdAt",
      header: "Sent Date",
      cell: ({ row }) => {
        try {
          return format(new Date(row.original.createdAt), "MMM dd, yyyy");
        } catch {
          return row.original.createdAt;
        }
      }
    },
    {
      accessorKey: "expiresAt",
      header: "Expiry Date",
      cell: ({ row }) => {
        if (row.original.status === 'ACCEPTED') return "—";
        try {
          return format(new Date(row.original.expiresAt), "MMM dd, yyyy");
        } catch {
          return row.original.expiresAt;
        }
      }
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const invite = row.original;
        const isPending = invite.status === 'PENDING';
        
        return (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onViewDetails(invite)}>
                <Eye className="mr-2 h-4 w-4" /> View Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {isPending && (
                <>
                  <DropdownMenuItem onClick={() => onResend(invite._id)}>
                    <Mail className="mr-2 h-4 w-4" /> Resend Invite
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onRevoke(invite._id)} className="text-orange-600">
                    <Ban className="mr-2 h-4 w-4" /> Revoke
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem onClick={() => onDelete(invite._id)} className="text-red-600">
                <Trash className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={data} />;
}
