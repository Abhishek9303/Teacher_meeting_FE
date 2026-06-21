'use client';

import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import Link from 'next/link';

export default function DeprecatedMeetingPage() {
  const searchParams = useSearchParams();
  const meetingId = searchParams.get('id');

  return (
    <div className="flex h-[80vh] items-center justify-center p-4">
      <Card className="max-w-md w-full border-destructive/20 shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-destructive" />
          </div>
          <CardTitle className="text-xl">Legacy Meeting Link</CardTitle>
          <CardDescription>Meeting ID: {meetingId}</CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            This meeting was scheduled using our old internal meeting system, which has been replaced by Google Meet.
          </p>
          <p className="font-medium text-sm">
            Please ask the teacher to cancel this meeting and schedule a new one to generate a valid Google Meet link.
          </p>
          <div className="pt-4 flex justify-center">
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Return to Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
