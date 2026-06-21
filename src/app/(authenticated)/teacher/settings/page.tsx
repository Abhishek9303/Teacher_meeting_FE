'use client';

import { useAuthStore } from "@/store/useAuthStore";
import { useTheme } from "next-themes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { UserCircle, Bell, Moon, Sun, Monitor } from "lucide-react";
import { useState, useEffect } from "react";

export default function TeacherSettingsPage() {
  const { user } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    setMounted(true);
  }, []);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'T';

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account settings and preferences.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Left column / Nav */}
        <div className="hidden md:flex flex-col gap-2">
          <Button 
            variant={activeTab === 'profile' ? 'secondary' : 'ghost'} 
            className={`justify-start ${activeTab !== 'profile' && 'text-muted-foreground'}`}
            onClick={() => setActiveTab('profile')}
          >
            <UserCircle className="mr-2 h-4 w-4" /> Profile
          </Button>
          <Button 
            variant={activeTab === 'notifications' ? 'secondary' : 'ghost'} 
            className={`justify-start ${activeTab !== 'notifications' && 'text-muted-foreground'}`}
            onClick={() => setActiveTab('notifications')}
          >
            <Bell className="mr-2 h-4 w-4" /> Notifications
          </Button>
         
        </div>

        {/* Right column / Content */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Profile Section */}
          {activeTab === 'profile' && (
            <>
              <Card className="border-primary/10 shadow-sm overflow-hidden relative">
            {/* Decorative background */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
            
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your profile details and public appearance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24 border-4 border-background shadow-sm">
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback className="text-3xl bg-primary/10 text-primary font-medium">{initials}</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">Change Avatar</Button>
                  <p className="text-xs text-muted-foreground">JPG, GIF or PNG. 1MB max.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" defaultValue={user?.name} readOnly className="bg-muted/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" defaultValue={user?.email} readOnly className="bg-muted/50" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" defaultValue={user?.role} readOnly className="bg-muted/50 w-full sm:w-1/2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preferences Section */}
          <Card className="border-primary/10 shadow-sm">
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the dashboard looks on your device.</CardDescription>
            </CardHeader>
            <CardContent>
              {mounted && (
                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={() => setTheme('light')}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'light' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                  >
                    <div className="p-2 bg-background rounded-full shadow-sm">
                      <Sun className="h-5 w-5 text-amber-500" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">Light Mode</p>
                      <p className="text-xs text-muted-foreground">Clean and bright</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setTheme('dark')}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'dark' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                  >
                    <div className="p-2 bg-background rounded-full shadow-sm">
                      <Moon className="h-5 w-5 text-blue-500" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">Dark Mode</p>
                      <p className="text-xs text-muted-foreground">Easy on the eyes</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setTheme('system')}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'system' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                  >
                    <div className="p-2 bg-background rounded-full shadow-sm">
                      <Monitor className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">System</p>
                      <p className="text-xs text-muted-foreground">Follows OS settings</p>
                    </div>
                  </button>
                </div>
              )}
            </CardContent>
          </Card>
          </>
          )}

          {/* Email Notifications */}
          {activeTab === 'notifications' && (
          <Card className="border-primary/10 shadow-sm">
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>Choose what updates you want to receive via email.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium">Meeting Invitations</Label>
                  <p className="text-sm text-muted-foreground">Receive emails when students accept or decline your meeting invites.</p>
                </div>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium">Meeting Reminders</Label>
                  <p className="text-sm text-muted-foreground">Receive a reminder email 30 minutes before a scheduled meeting.</p>
                </div>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium">Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">Receive a weekly digest of your meeting statistics.</p>
                </div>
                <Checkbox />
              </div>
            </CardContent>
          </Card>
          )}

          {/* Security Section */}
          {activeTab === 'security' && (
            <Card className="border-primary/10 shadow-sm">
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Manage your password and account protection.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input id="current-password" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" />
                </div>
                <Button className="mt-2">Update Password</Button>
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}
