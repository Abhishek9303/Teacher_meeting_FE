'use client';

import { useState } from "react";
import { DataTable } from "@/components/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Button, buttonVariants } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MeetingForm } from "@/features/meetings/components/MeetingForm";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getMyMeetings } from "@/services/api";
import { format } from "date-fns";

type Meeting = {
  id: string;
  _id: string; // From backend
  title: string;
  type: string;
  date: string;
  startTime: string;
  endTime: string;
  studentIds: string[];
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELED';
  meetingLink?: string;
};

const columns: ColumnDef<Meeting>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <Link href={`/teacher/meetings/${row.original._id || row.original.id}`} className="font-medium hover:underline text-primary">
        {row.getValue("title")}
      </Link>
    )
  },
  {
    accessorKey: "type",
    header: "Type",
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      const dateStr = row.getValue("date") as string;
      try {
        return format(new Date(dateStr), "MMM dd, yyyy");
      } catch (e) {
        return dateStr;
      }
    }
  },
  {
    accessorKey: "startTime",
    header: "Time",
    cell: ({ row }) => {
      return `${row.original.startTime} - ${row.original.endTime}`;
    }
  },
  {
    id: "students",
    header: "Students",
    cell: ({ row }) => {
      return row.original.studentIds?.length || 0;
    }
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <Badge variant={status === 'COMPLETED' ? 'default' : status === 'CANCELED' ? 'destructive' : 'secondary'}>
          {status}
        </Badge>
      );
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const meeting = row.original;
      if (meeting.status === 'SCHEDULED' && meeting.meetingLink) {
        return (
          <a href={meeting.meetingLink} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            Join
          </a>
        );
      }
      return null;
    }
  },
];

export default function TeacherMeetingsPage() {
  const [open, setOpen] = useState(false);

  const { data: meetings = [], isLoading } = useQuery({
    queryKey: ['meetings'],
    queryFn: () => getMyMeetings(),
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meetings</h1>
          <p className="text-muted-foreground mt-1">Manage your upcoming and past meetings.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            New Meeting
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Schedule a Meeting</DialogTitle>
              <DialogDescription>
                Fill out the details to schedule a new meeting with students.
              </DialogDescription>
            </DialogHeader>
            <MeetingForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-muted-foreground">Loading meetings...</div>
      ) : (
        <DataTable columns={columns} data={meetings} />
      )}
    </div>
  );
}
