'use client';

import { AuthLayout } from "@/components/shared/AuthLayout";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useGoogleLogin } from '@react-oauth/google';
import { Button } from '@/components/ui/button';
import { Suspense } from 'react';
import { loginWithGoogle } from '@/services/api';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const inviteToken = searchParams.get('inviteToken');

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        if (!tokenResponse.code) {
          throw new Error('No authorization code received');
        }

        const result = await loginWithGoogle(tokenResponse.code, inviteToken || undefined);

        setAuth(result.user, result.accessToken);
        
        if (inviteToken) {
          localStorage.removeItem('inviteToken');
        }

        toast.success('Successfully logged in');
        router.push(`/${result.user.role.toLowerCase()}/dashboard`);
      } catch (error: unknown) {
        const axiosError = error as import('axios').AxiosError<{ message: string }>;
        toast.error('Authentication failed', {
          description: axiosError.response?.data?.message || 'Unable to log in with Google',
        });
      }
    },
    onError: () => {
      toast.error('Google Sign-In was unsuccessful. Try again later.');
    },
    flow: 'auth-code',
    scope: 'https://www.googleapis.com/auth/calendar.events',
  });

  return (
    <AuthLayout 
      title="Welcome Back" 
      description="Sign in to your account to continue"
    >
      <div className="flex flex-col gap-4 items-center justify-center">
        <Button onClick={() => login()} size="lg" className="w-full max-w-sm flex gap-3 font-semibold text-lg py-6 shadow-md transition-transform hover:scale-[1.02]">
          <svg className="w-6 h-6 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </Button>
      </div>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
