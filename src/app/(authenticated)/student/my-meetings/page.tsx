'use client';

import { DataTable } from "@/components/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getMyMeetings } from "@/services/api";
import { format } from "date-fns";
import { Calendar, Clock, Video } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

type Meeting = {
  id: string;
  _id: string; // From backend
  title: string;
  type: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELED';
  meetingLink?: string;
  teacherId?: string; // populated with teacher details if backend supports it
};

const columns: ColumnDef<Meeting>[] = [
  {
    accessorKey: "title",
    header: "Meeting Title",
    cell: ({ row }) => (
      <div className="font-medium text-primary">
        {row.getValue("title")}
      </div>
    )
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Video className="w-4 h-4" />
        <span className="capitalize">{row.getValue("type")}</span>
      </div>
    )
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      const dateStr = row.getValue("date") as string;
      try {
        return (
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span>{format(new Date(dateStr), "MMM dd, yyyy")}</span>
          </div>
        );
      } catch (e) {
        return dateStr;
      }
    }
  },
  {
    accessorKey: "startTime",
    header: "Time",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span>{row.original.startTime} - {row.original.endTime}</span>
        </div>
      );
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
          <a href={meeting.meetingLink} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: 'sm' })}>
            Join Meeting
          </a>
        );
      }
      return null;
    }
  }
];

export default function StudentMeetingsPage() {
  const { data: meetings = [], isLoading, error } = useQuery({
    queryKey: ['student-meetings'],
    queryFn: () => getMyMeetings(),
  });

  const scheduledMeetings = meetings.filter((m: Meeting) => m.status === 'SCHEDULED');

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Meetings</h1>
          <p className="text-muted-foreground mt-1">View your upcoming scheduled sessions with teachers.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-sm relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl opacity-70" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary">
              Upcoming Meetings
            </CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {isLoading ? "-" : scheduledMeetings.length}
            </div>
            <p className="text-xs text-primary/80 mt-1">
              Scheduled sessions
            </p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-muted-foreground gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p>Loading your schedule...</p>
        </div>
      ) : error ? (
        <div className="py-10 text-center text-red-500 bg-red-500/10 rounded-lg">
          Failed to load meetings. Please try again later.
        </div>
      ) : meetings.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
          <Calendar className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p>You have no scheduled meetings yet.</p>
        </div>
      ) : (
        <div className="rounded-xl border shadow-sm bg-background overflow-hidden">
          <DataTable columns={columns} data={meetings} />
        </div>
      )}
    </div>
  );
}
