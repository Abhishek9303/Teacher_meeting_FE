'use client';

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getStudents, createMeeting } from "@/services/api";
import { Checkbox } from "@/components/ui/checkbox";

export const meetingSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters."),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  type: z.string().min(1, "Meeting type is required"),
  studentEmails: z.array(z.string().email("Invalid email")).min(1, "Select at least one student"),
});

export type MeetingFormValues = z.infer<typeof meetingSchema>;

export interface MeetingFormProps {
  onSuccess?: () => void;
}

export function MeetingForm({ onSuccess }: MeetingFormProps) {
  const queryClient = useQueryClient();

  const { data: students = [], isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: getStudents,
  });

  const { register, control, handleSubmit, formState: { errors } } = useForm<MeetingFormValues>({
    resolver: zodResolver(meetingSchema),
    defaultValues: {
      title: "",
      description: "",
      date: "",
      startTime: "",
      endTime: "",
      type: "",
      studentEmails: [],
    },
  });

  const createMeetingMutation = useMutation({
    mutationFn: createMeeting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      toast.success("Meeting scheduled successfully");
      if (onSuccess) onSuccess();
    },
    onError: (error: import("axios").AxiosError<{ message: string }>) => {
      toast.error(error.response?.data?.message || "Failed to schedule meeting");
    }
  });

  function onSubmit(values: MeetingFormValues) {
    createMeetingMutation.mutate(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title" className={errors.title ? "text-destructive" : ""}>Title</Label>
        <Input id="title" placeholder="e.g. Project Review" {...register("title")} />
        {errors.title && <p className="text-sm font-medium text-destructive">{errors.title.message}</p>}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date" className={errors.date ? "text-destructive" : ""}>Date</Label>
          <Input id="date" type="date" {...register("date")} />
          {errors.date && <p className="text-sm font-medium text-destructive">{errors.date.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="type" className={errors.type ? "text-destructive" : ""}>Type</Label>
          <Controller<MeetingFormValues, "type">
            control={control}
            name="type"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value || null}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="REVIEW">Review</SelectItem>
                  <SelectItem value="MENTORING">Mentoring</SelectItem>
                  <SelectItem value="SYNC">Weekly Sync</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.type && <p className="text-sm font-medium text-destructive">{errors.type.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startTime" className={errors.startTime ? "text-destructive" : ""}>Start Time</Label>
          <Input id="startTime" type="time" {...register("startTime")} />
          {errors.startTime && <p className="text-sm font-medium text-destructive">{errors.startTime.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime" className={errors.endTime ? "text-destructive" : ""}>End Time</Label>
          <Input id="endTime" type="time" {...register("endTime")} />
          {errors.endTime && <p className="text-sm font-medium text-destructive">{errors.endTime.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label className={errors.studentEmails ? "text-destructive" : ""}>Select Students</Label>
        <div className="max-h-32 overflow-y-auto border rounded-md p-2 space-y-2">
          {loadingStudents ? (
            <p className="text-sm text-muted-foreground p-2">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="text-sm text-muted-foreground p-2">No students found.</p>
          ) : (
            <Controller
              control={control}
              name="studentEmails"
              render={({ field }) => (
                <>
                  {students.map((student: { id: string; name: string; email: string; avatar?: string }) => (
                    <div key={student.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`student-${student.id}`}
                        checked={field.value?.includes(student.email)}
                        onCheckedChange={(checked) => {
                          const val = field.value || [];
                          if (checked) {
                            field.onChange([...val, student.email]);
                          } else {
                            field.onChange(val.filter((v) => v !== student.email));
                          }
                        }}
                      />
                      <label
                        htmlFor={`student-${student.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {student.name} ({student.email})
                      </label>
                    </div>
                  ))}
                </>
              )}
            />
          )}
        </div>
        {errors.studentEmails && <p className="text-sm font-medium text-destructive">{errors.studentEmails.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className={errors.description ? "text-destructive" : ""}>Notes (Optional)</Label>
        <Textarea id="description" placeholder="Any preparation notes for students..." {...register("description")} />
        {errors.description && <p className="text-sm font-medium text-destructive">{errors.description.message}</p>}
      </div>
      
      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={createMeetingMutation.isPending}>
          {createMeetingMutation.isPending ? "Scheduling..." : "Schedule Meeting"}
        </Button>
      </div>
    </form>
  );
}
