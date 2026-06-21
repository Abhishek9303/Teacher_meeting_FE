import React, { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createInvite, createBulkInvites } from "@/services/api";
import { toast } from "sonner";
import { UploadCloud, Users, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

const singleInviteSchema = z.object({
  studentName: z.string().optional(),
  studentEmail: z.string().email("Invalid email address"),
});

type SingleInviteFormValues = z.infer<typeof singleInviteSchema>;

interface ParsedInvite {
  studentName?: string;
  studentEmail: string;
}

type TabType = "single" | "multiple" | "csv";

export function InvitationForm({ onSuccess }: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>("single");
  const [multipleEmails, setMultipleEmails] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Single Invite Form
  const { register, handleSubmit, formState: { errors }, reset } = useForm<SingleInviteFormValues>({
    resolver: zodResolver(singleInviteSchema),
    defaultValues: { studentName: "", studentEmail: "" }
  });

  // Mutations
  const singleMutation = useMutation({
    mutationFn: createInvite,
    onSuccess: () => { handleSuccess("Invitation sent successfully!"); reset(); }
  });

  const bulkMutation = useMutation({
    mutationFn: createBulkInvites,
    onSuccess: (data) => {
      handleSuccess(`Successfully sent ${data.successful} invites! ${data.failed > 0 ? `Failed: ${data.failed}` : ''}`);
      setMultipleEmails("");
      setCsvFile(null);
    }
  });

  const handleSuccess = (msg: string) => {
    queryClient.invalidateQueries({ queryKey: ['invites'] });
    toast.success(msg);
    if (onSuccess) onSuccess();
  };

  const handleError = (error: unknown) => {
    const err = error as import('axios').AxiosError<{ message: string }>;
    toast.error(err.response?.data?.message || "Failed to process invitations.");
  };

  // Handlers
  const onSingleSubmit = (data: SingleInviteFormValues) => {
    singleMutation.mutate(data, { onError: handleError });
  };

  const handleMultipleSubmit = () => {
    const emails = multipleEmails.split(',').map(e => e.trim()).filter(e => e);
    
    // Basic validation
    const invalidEmails = emails.filter(e => !/^\S+@\S+\.\S+$/.test(e));
    if (invalidEmails.length > 0) {
      return toast.error(`Invalid emails found: ${invalidEmails.join(', ')}`);
    }
    if (emails.length === 0) {
      return toast.error("Please enter at least one valid email.");
    }

    const payload: ParsedInvite[] = emails.map(email => ({ studentEmail: email }));
    bulkMutation.mutate({ invites: payload }, { onError: handleError });
  };

  const handleCsvSubmit = () => {
    if (!csvFile) return toast.error("Please upload a CSV file first.");

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return toast.error("File is empty.");

      // Native CSV Parser
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
      const invites: ParsedInvite[] = [];
      const errors: string[] = [];

      lines.forEach((line, index) => {
        // Handle basic quotes and commas
        const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
        const cleanCols = cols.map(c => c.replace(/^"|"$/g, '').trim());

        if (cleanCols.length === 0) return;

        // Determine if it's name,email or just email
        let name = undefined;
        let email = "";

        if (cleanCols.length === 1) {
          email = cleanCols[0];
        } else {
          name = cleanCols[0];
          email = cleanCols[1];
        }

        // Validate email format
        if (/^\S+@\S+\.\S+$/.test(email)) {
          invites.push({ studentName: name, studentEmail: email });
        } else if (index !== 0 || !email.toLowerCase().includes('email')) { 
          // Ignore header row mismatches
          errors.push(`Row ${index + 1}: Invalid email '${email}'`);
        }
      });

      if (invites.length === 0) {
        return toast.error("No valid emails found in the CSV.");
      }

      if (errors.length > 0) {
        toast.warning(`Found ${errors.length} invalid rows, skipping them.`);
      }

      bulkMutation.mutate({ invites }, { onError: handleError });
    };
    reader.readAsText(csvFile);
  };

  const isPending = singleMutation.isPending || bulkMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Custom Tabs */}
      <div className="flex bg-muted p-1 rounded-md">
        <button
          onClick={() => setActiveTab("single")}
          className={cn("flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded-sm transition-all", 
            activeTab === "single" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          <Mail className="w-4 h-4" /> Single
        </button>
        <button
          onClick={() => setActiveTab("multiple")}
          className={cn("flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded-sm transition-all", 
            activeTab === "multiple" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          <Users className="w-4 h-4" /> Multiple
        </button>
        <button
          onClick={() => setActiveTab("csv")}
          className={cn("flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded-sm transition-all", 
            activeTab === "csv" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          <UploadCloud className="w-4 h-4" /> CSV
        </button>
      </div>

      {/* Single Invite */}
      {activeTab === "single" && (
        <form onSubmit={handleSubmit(onSingleSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="studentName" className={errors.studentName ? "text-destructive" : ""}>Student Name (Optional)</Label>
            <Input id="studentName" placeholder="e.g. John Doe" {...register("studentName")} />
            {errors.studentName && <p className="text-sm font-medium text-destructive">{errors.studentName.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="studentEmail" className={errors.studentEmail ? "text-destructive" : ""}>Student Email</Label>
            <Input id="studentEmail" type="email" placeholder="e.g. john@example.com" {...register("studentEmail")} />
            {errors.studentEmail && <p className="text-sm font-medium text-destructive">{errors.studentEmail.message}</p>}
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Sending..." : "Send Invite"}
            </Button>
          </div>
        </form>
      )}

      {/* Multiple Emails */}
      {activeTab === "multiple" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="multipleEmails">Email Addresses</Label>
            <Textarea 
              id="multipleEmails" 
              placeholder="student1@gmail.com, student2@gmail.com" 
              value={multipleEmails}
              onChange={(e) => setMultipleEmails(e.target.value)}
              className="min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground">Separate multiple email addresses with a comma.</p>
          </div>
          
          <div className="flex justify-end pt-4">
            <Button onClick={handleMultipleSubmit} disabled={isPending || !multipleEmails.trim()}>
              {isPending ? "Sending..." : "Send Invites"}
            </Button>
          </div>
        </div>
      )}

      {/* CSV Upload */}
      {activeTab === "csv" && (
        <div className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center space-y-4 bg-muted/30">
            <div className="bg-primary/10 p-3 rounded-full">
              <UploadCloud className="w-6 h-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">Upload a CSV file</p>
              <p className="text-xs text-muted-foreground mt-1">Format: Name, Email (or just Email)</p>
            </div>
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef}
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
            />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              {csvFile ? csvFile.name : "Select File"}
            </Button>
          </div>

          <div className="flex justify-end pt-4">
            <Button onClick={handleCsvSubmit} disabled={isPending || !csvFile}>
              {isPending ? "Processing..." : "Import & Invite"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
