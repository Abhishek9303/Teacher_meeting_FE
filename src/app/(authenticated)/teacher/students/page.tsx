'use client';

import { useQuery } from "@tanstack/react-query";
import { getStudents } from "@/services/api";
import { DataTable } from "@/components/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

interface Student {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export default function TeacherStudentsPage() {
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['students'],
    queryFn: getStudents,
  });

  const students: Student[] = response || [];

  const columns: ColumnDef<Student>[] = [
    {
      accessorKey: "name",
      header: "Student Name",
      cell: ({ row }) => {
        const student = row.original;
        const initials = student.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
        
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={student.avatar} alt={student.name} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{student.name}</p>
            </div>
          </div>
        );
      }
    },
    {
      accessorKey: "email",
      header: "Email Address",
      cell: ({ row }) => (
        <div className="text-muted-foreground">{row.getValue("email")}</div>
      )
    },
    {
      id: "actions",
      cell: () => {
        return (
          <div className="flex justify-end">
            <div className="text-xs px-2 py-1 bg-green-500/10 text-green-600 rounded-full font-medium">
              Active
            </div>
          </div>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students Directory</h1>
          <p className="text-muted-foreground mt-1">View and manage all registered students in your classes.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-sm relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl opacity-70" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary">
              Total Students
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{isLoading ? "-" : students.length}</div>
            <p className="text-xs text-primary/80 mt-1">
              Currently registered
            </p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-muted-foreground gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p>Loading students directory...</p>
        </div>
      ) : error ? (
        <div className="py-10 text-center text-red-500 bg-red-500/10 rounded-lg">
          Failed to load students. Please try again later.
        </div>
      ) : students.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
          <Users className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p>No students found. Start by sending out some invitations!</p>
        </div>
      ) : (
        <div className="rounded-xl border shadow-sm bg-background overflow-hidden">
          <DataTable columns={columns} data={students} />
        </div>
      )}
    </div>
  );
}
