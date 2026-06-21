import { apiClient } from './apiClient';

// --- AUTH ---
export const loginWithGoogle = async (authCode: string, inviteToken?: string) => {
  const { data } = await apiClient.post('/auth/google', { authCode, inviteToken });
  return data.data; // { accessToken, user }
};

export const logout = async () => {
  const { data } = await apiClient.post('/auth/logout');
  return data.data;
};

// --- INVITES ---
export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';

export interface Invite {
  _id: string;
  token: string;
  studentName: string;
  studentEmail: string;
  status: InviteStatus;
  expiresAt: string;
  acceptedAt?: string;
  createdAt: string;
}

export interface GetInvitesParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export const createInvite = async (data: { studentName?: string; studentEmail: string }) => {
  const response = await apiClient.post('/invites', data);
  return response.data;
};

export const createBulkInvites = async (data: { invites: { studentName?: string; studentEmail: string }[] }) => {
  const response = await apiClient.post('/invites/bulk', data);
  return response.data;
};

export const getInvites = async (params?: GetInvitesParams) => {
  const response = await apiClient.get('/invites', { params });
  return response.data;
};

export const getInvite = async (id: string) => {
  const response = await apiClient.get(`/invites/${id}`);
  return response.data;
};

export const revokeInvite = async (id: string) => {
  const response = await apiClient.post(`/invites/${id}/revoke`);
  return response.data;
};

export const resendInvite = async (id: string) => {
  const response = await apiClient.post(`/invites/${id}/resend`);
  return response.data;
};

export const deleteInvite = async (id: string) => {
  const response = await apiClient.delete(`/invites/${id}`);
  return response.data;
};

export const validateInviteToken = async (token: string) => {
  const response = await apiClient.get(`/invites/validate/${token}`);
  return response.data;
};

export const verifyInvite = async (token: string) => {
  const { data } = await apiClient.get(`/invites/verify/${token}`);
  return data.data; // { valid, role, email }
};

// --- USERS ---
export const getStudents = async () => {
  const { data } = await apiClient.get('/users/students');
  return data.data; // Array of students
};

// --- MEETINGS ---
export interface CreateMeetingPayload {
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
  type: string;
  studentEmails: string[];
}

export const getMyMeetings = async (date?: string) => {
  const { data } = await apiClient.get('/meetings', { params: { date } });
  return data.data; // Array of meetings
};

export const createMeeting = async (payload: CreateMeetingPayload) => {
  const { data } = await apiClient.post('/meetings', payload);
  return data.data;
};

export const cancelMeeting = async (meetingId: string) => {
  const { data } = await apiClient.patch(`/meetings/${meetingId}/cancel`);
  return data.data;
};

// --- NOTIFICATIONS ---
export interface Notification {
  _id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export const getNotifications = async () => {
  const { data } = await apiClient.get('/notifications');
  return data.data as Notification[];
};

export const markNotificationAsRead = async (id: string) => {
  const { data } = await apiClient.patch(`/notifications/${id}/read`);
  return data.data;
};

export const markAllNotificationsAsRead = async () => {
  const { data } = await apiClient.patch('/notifications/read-all');
  return data.data;
};
