'use client';

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { validateInviteToken } from "@/services/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MailCheck, AlertTriangle } from "lucide-react";

export default function StudentInvitePage() {
  const { token } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteData, setInviteData] = useState<{ studentName: string; studentEmail: string } | null>(null);

  useEffect(() => {
    if (!token) return;

    validateInviteToken(token as string)
      .then((res) => {
        setInviteData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Invalid or expired invitation.");
        setLoading(false);
      });
  }, [token]);

  const handleContinue = () => {
    // Redirect to login page and pass the token via query params
    router.push(`/login?inviteToken=${token}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20 p-4">
        <Card className="w-full max-w-md shadow-lg border-destructive/20">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
            </div>
            <CardTitle className="text-xl">Invitation Invalid</CardTitle>
            <CardDescription className="text-base mt-2 text-destructive">{error}</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 flex justify-center">
            <Button variant="outline" onClick={() => router.push('/login')}>Go to Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <MailCheck className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">You've been invited!</CardTitle>
          <CardDescription className="text-base mt-2">
            Welcome, <strong>{inviteData?.studentName}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground text-center mb-6">
            Your teacher has invited you to join the Meeting Scheduler Platform. You must log in with <strong>{inviteData?.studentEmail}</strong> to accept this invitation.
          </p>
          <Button className="w-full" size="lg" onClick={handleContinue}>
            Continue with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
