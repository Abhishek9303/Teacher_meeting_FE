'use client';

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createMeeting } from "@/services/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { X } from "lucide-react";

const createMeetingSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:mm"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:mm"),
  type: z.enum(['REVIEW', 'MENTORING', 'SYNC']),
});

type CreateMeetingValues = z.infer<typeof createMeetingSchema>;

export default function CreateMeetingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [emails, setEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");

  const { register, handleSubmit, control, formState: { errors } } = useForm<CreateMeetingValues>({
    resolver: zodResolver(createMeetingSchema),
    defaultValues: {
      title: "",
      description: "",
      date: new Date().toISOString().split('T')[0],
      startTime: "10:00",
      endTime: "10:30",
      type: "SYNC",
    }
  });

  const mutation = useMutation({
    mutationFn: createMeeting,
    onSuccess: () => {
      toast.success("Meeting created successfully! Invitations sent.");
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      router.push("/teacher/meetings");
    },
    onError: (error: unknown) => {
      const err = error as import('axios').AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || "Failed to create meeting.");
    }
  });

  const handleEmailKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addEmail();
    }
  };

  const addEmail = () => {
    const trimmed = emailInput.trim().replace(',', '');
    if (!trimmed) return;
    
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (emails.includes(trimmed)) {
      toast.warning("Email already added.");
      return;
    }

    setEmails([...emails, trimmed]);
    setEmailInput("");
  };

  const removeEmail = (targetEmail: string) => {
    setEmails(emails.filter(e => e !== targetEmail));
  };

  const onSubmit = (data: CreateMeetingValues) => {
    if (emails.length === 0) {
      toast.error("You must add at least one student email.");
      return;
    }

    mutation.mutate({
      ...data,
      studentEmails: emails
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Meeting</h1>
        <p className="text-muted-foreground mt-1">Schedule a meeting and send out automated calendar invites.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Meeting Details</CardTitle>
          <CardDescription>Enter the meeting information below.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Basic Info */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" placeholder="e.g. Weekly Mentoring Session" {...register("title")} />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Meeting Type</Label>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SYNC">Sync</SelectItem>
                        <SelectItem value="REVIEW">Project Review</SelectItem>
                        <SelectItem value="MENTORING">Mentoring</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" {...register("date")} />
                  {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input id="startTime" type="time" {...register("startTime")} />
                  {errors.startTime && <p className="text-sm text-destructive">{errors.startTime.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input id="endTime" type="time" {...register("endTime")} />
                  {errors.endTime && <p className="text-sm text-destructive">{errors.endTime.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea id="description" placeholder="Agenda or notes..." {...register("description")} />
              </div>
            </div>

            {/* Student Emails */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-lg font-medium">Invite Students</h3>
              <div className="space-y-2">
                <Label>Student Emails</Label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="student@example.com (Press Enter)" 
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    onKeyDown={handleEmailKeyDown}
                  />
                  <Button type="button" variant="secondary" onClick={addEmail}>Add</Button>
                </div>
                <p className="text-xs text-muted-foreground">Type an email and press Enter. Unregistered guests will receive an onboarding link!</p>
              </div>

              {emails.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2 p-4 border rounded-md bg-muted/20">
                  {emails.map(email => (
                    <span key={email} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-primary/10 text-primary font-medium">
                      {email}
                      <button type="button" onClick={() => removeEmail(email)} className="hover:text-destructive transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Creating..." : "Create & Send Invites"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
