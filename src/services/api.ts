const ADMIN_TOKEN_KEY = 'sweet_souls_admin_token';
const USER_TOKEN_KEY = 'sweet_souls_user_token';

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function getUserToken(): string | null {
  return localStorage.getItem(USER_TOKEN_KEY);
}

export function setUserToken(token: string | null) {
  if (token) localStorage.setItem(USER_TOKEN_KEY, token);
  else localStorage.removeItem(USER_TOKEN_KEY);
}

async function request<T>(url: string, options: RequestInit = {}, auth: false | 'admin' | 'user' = false): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> || {}),
  };

  if (auth === 'admin') {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  } else if (auth === 'user') {
    const token = getUserToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Public
  getPublicSections: () => request<{ source: string; sections: Record<string, any> }>('/api/sections/public'),
  getPublicPlans: () => request<{ source: string; plans: any[] }>('/api/plans/public'),
  getPaymentConfig: () => request<{ configured: boolean; keyId: string; mode: string }>('/api/payments/config'),
  createRazorpayOrder: (payload: {
    planId: string;
    durationMonths?: number;
    memberId?: string;
    memberName?: string;
    email?: string;
    phone?: string;
    hosted?: boolean;
  }) =>
    request<{
      transactionId: string;
      orderId: string;
      paymentLinkUrl?: string;
      amount: number;
      currency: string;
      keyId: string;
      mode: string;
      planName: string;
    }>('/api/payments/create-order', { method: 'POST', body: JSON.stringify(payload) }),
  verifyRazorpayPayment: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    method?: string;
  }) => request<{ verified: boolean; transaction: any }>('/api/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin Auth
  adminLogin: (email: string, password: string) =>
    request<{ token: string; user: { id: number; email: string; name: string; role: string } }>(
      '/api/admin/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    ),
  adminMe: () => request<{ user: any }>('/api/admin/me', {}, 'admin'),
  adminLogout: () => request('/api/admin/logout', { method: 'POST' }, 'admin'),

  // Admin Sections (Partial Editing)
  getAdminSections: () => request<{ sections: any[] }>('/api/sections', {}, 'admin'),
  patchSection: (key: string, body: { fields?: Record<string, any>; enabled?: boolean; title?: string }) =>
    request<{ section: any }>(`/api/sections/${key}`, { method: 'PATCH', body: JSON.stringify(body) }, 'admin'),

  // Admin Plans
  getAdminPlans: () => request<{ plans: any[]; analytics?: any }>('/api/plans', {}, 'admin'),
  createAdminPlan: (body: any) =>
    request<{ plan: any }>('/api/plans/admin/create', { method: 'POST', body: JSON.stringify(body) }, 'admin'),
  duplicateAdminPlan: (id: string) =>
    request<{ plan: any }>(`/api/plans/admin/${id}/duplicate`, { method: 'POST' }, 'admin'),
  patchPlan: (id: string, body: any) =>
    request<{ plan: any }>(`/api/plans/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, 'admin'),
  deleteAdminPlan: (id: string) =>
    request(`/api/plans/admin/${id}`, { method: 'DELETE' }, 'admin'),

  // Admin API Keys, CSV, PEM
  getKeys: () => request<{ keys: any[] }>('/api/admin/integrations/keys', {}, 'admin'),
  addKey: (body: { provider: string; label: string; keyId: string; keySecret: string; mode: string }) =>
    request<{ key: any }>('/api/admin/integrations/keys', { method: 'POST', body: JSON.stringify(body) }, 'admin'),
  patchKey: (id: string, body: any) =>
    request<{ key: any }>(`/api/admin/integrations/keys/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, 'admin'),
  deleteKey: (id: string) =>
    request('/api/admin/integrations/keys/' + id, { method: 'DELETE' }, 'admin'),
  testKey: (id: string) =>
    request<{ ok: boolean; message: string; key: any }>(`/api/admin/integrations/keys/${id}/test`, { method: 'POST' }, 'admin'),

  previewCsv: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<any>('/api/admin/integrations/csv/preview', { method: 'POST', body: fd }, 'admin');
  },
  importCsv: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<any>('/api/admin/integrations/csv/import', { method: 'POST', body: fd }, 'admin');
  },
  getCsvImports: () => request<{ imports: any[] }>('/api/admin/integrations/csv/imports', {}, 'admin'),
  deleteCsvImport: (id: string) =>
    request(`/api/admin/integrations/csv/imports/${id}`, { method: 'DELETE' }, 'admin'),

  uploadPem: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ certificate: any }>('/api/admin/integrations/pem/upload', { method: 'POST', body: fd }, 'admin');
  },
  getPemCertificates: () => request<{ certificates: any[] }>('/api/admin/integrations/pem', {}, 'admin'),
  deletePem: (id: string) =>
    request(`/api/admin/integrations/pem/${id}`, { method: 'DELETE' }, 'admin'),

  // Payments & Monitoring
  getAdminPayments: () => request<{ transactions: any[] }>('/api/payments/admin/list', {}, 'admin'),
  refundPayment: (id: string) =>
    request<{ ok: boolean; refundId: string }>(`/api/payments/admin/${id}/refund`, { method: 'POST' }, 'admin'),
  getMonitoring: () => request<{ services: any; redisLogs: any[]; auditLogs: any[] }>('/api/admin/monitoring', {}, 'admin'),
  testRedis: () => request<{ ok: boolean; status: string; pong?: string; error?: string }>('/api/admin/monitoring/test-redis', { method: 'POST' }, 'admin'),

  // Platform Settings, Offers, Broadcast Notifications, AWS S3 Upload
  getPublicSettings: () => request<{ settings: any }>('/api/platform/settings/public'),
  patchSettings: (body: any) =>
    request<{ settings: any }>('/api/platform/settings', { method: 'PATCH', body: JSON.stringify(body) }, 'admin'),
  getOffers: () => request<{ offers: any[] }>('/api/platform/offers'),
  createOffer: (body: any) =>
    request<{ offer: any }>('/api/platform/offers', { method: 'POST', body: JSON.stringify(body) }, 'admin'),
  deleteOffer: (id: string) =>
    request(`/api/platform/offers/${id}`, { method: 'DELETE' }, 'admin'),
  getBroadcastNotifications: () => request<{ notifications: any[] }>('/api/platform/notifications'),
  sendBroadcastNotification: (body: any) =>
    request<{ notification: any }>('/api/platform/notifications', { method: 'POST', body: JSON.stringify(body) }, 'admin'),
  deleteBroadcastNotification: (id: string) =>
    request(`/api/platform/notifications/${id}`, { method: 'DELETE' }, 'admin'),
  uploadToS3: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ ok: boolean; url: string; key: string }>('/api/platform/s3/upload', { method: 'POST', body: fd }, 'admin');
  },

  // Real User Auth & Profile
  sendUserOtp: (body: { target: string; channel?: 'email' | 'mobile'; purpose?: 'register' | 'login'; name?: string }) =>
    request<{ ok: boolean; message: string; otpToken?: string }>('/api/user/auth/send-otp', { method: 'POST', body: JSON.stringify(body) }),
  registerUser: (body: any) =>
    request<{ token: string; user: any }>('/api/user/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  loginUser: (body: { identifier: string; password?: string; otp?: string; otpToken?: string; rememberMe?: boolean }) =>
    request<{ token: string; user: any }>('/api/user/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  googleLogin: (credential: string) =>
    request<{ token: string; user: any }>('/api/user/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
  forgotPassword: (email: string) =>
    request<{ ok: boolean; message: string }>('/api/user/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token: string, newPassword: string) =>
    request<{ ok: boolean; message: string }>('/api/user/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword }) }),
  logoutUserSession: () => request('/api/user/auth/logout', { method: 'POST' }, 'user'),

  getCurrentUser: () => request<{ user: any }>('/api/user/me', {}, 'user'),
  updateUserProfile: (body: any) => request<{ user: any }>('/api/user/profile', { method: 'PUT', body: JSON.stringify(body) }, 'user'),
  uploadUserAvatar: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ ok: boolean; avatarUrl: string; storage: string; user: any }>('/api/user/upload-avatar', { method: 'POST', body: fd }, 'user');
  },
  uploadMultiPhotos: (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    return request<{ ok: boolean; photos: string[]; storage: string; user: any }>('/api/user/photos', { method: 'POST', body: fd }, 'user');
  },
  setPrimaryPhoto: (photoUrl: string) =>
    request<{ ok: boolean; user: any }>('/api/user/photos/primary', { method: 'PATCH', body: JSON.stringify({ photoUrl }) }, 'user'),
  deleteProfilePhoto: (photoUrl: string) =>
    request<{ ok: boolean; photos: string[]; user: any }>('/api/user/photos', { method: 'DELETE', body: JSON.stringify({ photoUrl }) }, 'user'),
  deleteUserAvatar: () =>
    request<{ ok: boolean; user: any }>('/api/user/avatar', { method: 'DELETE' }, 'user'),
  getIdProof: () =>
    request<{ verification: any }>('/api/user/id-proof', {}, 'user'),
  deleteIdProof: () =>
    request<{ ok: boolean }>('/api/user/id-proof', { method: 'DELETE' }, 'user'),
  submitIdProof: (docType: string, docNumberLast4: string, file: File) => {
    const fd = new FormData();
    fd.append('docType', docType);
    fd.append('docNumberLast4', docNumberLast4);
    fd.append('file', file);
    return request<{ ok: boolean; verification: any; storage: string }>('/api/user/id-proof', { method: 'POST', body: fd }, 'user');
  },
  getAdminIdProofs: () =>
    request<{ verifications: any[] }>('/api/user/admin/id-proofs', {}, 'admin'),
  reviewIdProof: (id: string, payload: { status: 'Approved' | 'Rejected' | 'Pending'; rejectionReason?: string }) =>
    request<{ verification: any }>(`/api/user/admin/id-proofs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, 'admin'),
  changeUserPassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean; message: string }>('/api/user/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) }, 'user'),
  getUserSessions: () => request<{ sessions: any[] }>('/api/user/sessions', {}, 'user'),
  logoutAllDevices: () => request('/api/user/logout-all', { method: 'POST' }, 'user'),
  deleteUserAccount: () => request('/api/user/account', { method: 'DELETE' }, 'user'),

  // Admin Real Users & Email/Reset Logs
  getAdminUsers: () => request<{ users: any[] }>('/api/user/admin/users', {}, 'admin'),
  createAdminUser: (payload: Record<string, any>) =>
    request<{ ok: boolean; user: any }>('/api/user/admin/users', { method: 'POST', body: JSON.stringify(payload) }, 'admin'),
  syncProfiles: (since?: string) =>
    request<{ ok: boolean; syncedAt: string; profiles: any[] }>(
      `/api/sync${since ? `?since=${encodeURIComponent(since)}` : ''}`,
      { cache: 'no-store' },
      getUserToken() ? 'user' : false
    ),
  patchAdminUser: (id: string, body: any) => request<{ user: any }>(`/api/user/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, 'admin'),
  deleteAdminUser: (id: string) => request(`/api/user/admin/users/${id}`, { method: 'DELETE' }, 'admin'),
  getAdminEmailLogs: () => request<{ emailLogs: any[]; resetLogs: any[] }>('/api/user/admin/logs', {}, 'admin'),

  // Matrimony Religions, Castes, Matching, Shortlist, Saved Searches, Viewed
  getReligions: () => request<{ religions: any[] }>('/api/matrimony/religions'),
  getMatchedProfiles: (params: Record<string, string | number | boolean> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== null) qs.set(k, String(v));
    });
    const q = qs.toString();
    return request<{ profiles: any[]; willingAnyCaste: boolean }>(
      `/api/matrimony/matches${q ? `?${q}` : ''}`,
      {},
      getUserToken() ? 'user' : false
    );
  },
  getShortlist: () => request<{ shortlistIds: string[] }>('/api/matrimony/shortlist', {}, 'user'),
  toggleShortlistApi: (profileId: string) =>
    request<{ shortlisted: boolean; profileId: string }>(`/api/matrimony/shortlist/${profileId}`, { method: 'POST' }, 'user'),
  getSavedSearches: () => request<{ savedSearches: any[] }>('/api/matrimony/saved-searches', {}, 'user'),
  createSavedSearch: (body: { name: string; summary: string; filters: any }) =>
    request<{ savedSearch: any }>('/api/matrimony/saved-searches', { method: 'POST', body: JSON.stringify(body) }, 'user'),
  deleteSavedSearch: (id: string) =>
    request(`/api/matrimony/saved-searches/${id}`, { method: 'DELETE' }, 'user'),
  getViewedProfiles: () => request<{ viewedIds: string[] }>('/api/matrimony/viewed', {}, 'user'),
  recordViewedProfile: (profileId: string) =>
    request(`/api/matrimony/viewed/${profileId}`, { method: 'POST' }, 'user'),

  // Admin Religion/Caste & DB Backup/Cleanup
  addAdminReligion: (name: string) =>
    request('/api/matrimony/admin/religions', { method: 'POST', body: JSON.stringify({ name }) }, 'admin'),
  addAdminCaste: (religionId: string, name: string) =>
    request('/api/matrimony/admin/castes', { method: 'POST', body: JSON.stringify({ religionId, name }) }, 'admin'),
  deleteAdminCaste: (id: string) =>
    request(`/api/matrimony/admin/castes/${id}`, { method: 'DELETE' }, 'admin'),
  createDbBackup: (label?: string) =>
    request<{ ok: boolean; backupId: string; counts: any }>('/api/matrimony/admin/backup', { method: 'POST', body: JSON.stringify({ label }) }, 'admin'),
  cleanupDummyData: () =>
    request<{ ok: boolean; backupId: string; removed: any }>('/api/matrimony/admin/cleanup-dummy', { method: 'POST' }, 'admin'),

  // Staff Module & RBAC
  staffLogin: (identifier: string, password: string) =>
    request<{ token: string; user: any }>('/api/staff/login', { method: 'POST', body: JSON.stringify({ identifier, password }) }),
  getAdminStaff: () => request<{ staff: any[] }>('/api/staff/admin/list', {}, 'admin'),
  createAdminStaff: (body: any) =>
    request<{ staff: any }>('/api/staff/admin/create', { method: 'POST', body: JSON.stringify(body) }, 'admin'),
  updateAdminStaff: (id: string, body: any) =>
    request<{ staff: any }>(`/api/staff/admin/${id}`, { method: 'PUT', body: JSON.stringify(body) }, 'admin'),
  deleteAdminStaff: (id: string) =>
    request(`/api/staff/admin/${id}`, { method: 'DELETE' }, 'admin'),

  // Persisted Interests, Messages & Support Tickets
  sendInterestApi: (toProfileId: string) =>
    request('/api/matrimony/interests', { method: 'POST', body: JSON.stringify({ toProfileId }) }, 'user'),
  sendMessageApi: (toProfileId: string, text: string, clientMsgId?: string) =>
    request<{ message: any }>('/api/messaging/messages', { method: 'POST', body: JSON.stringify({ toProfileId, text, clientMsgId }) }, 'user'),
  createTicketApi: (subject: string, category: string, message: string) =>
    request('/api/matrimony/tickets', { method: 'POST', body: JSON.stringify({ subject, category, message }) }, getUserToken() ? 'user' : false),

  // Real-time/Near-Real-Time Messaging, Online Presence & Notifications
  sendHeartbeat: () => request<{ ok: boolean; lastActiveAt: number }>('/api/messaging/heartbeat', { method: 'POST' }, 'user'),
  getConversations: () => request<{ conversations: any[] }>('/api/messaging/conversations', {}, 'user'),
  getChatMessages: (peerId: string, before?: number) =>
    request<{ peer: any; messages: any[]; hasMore: boolean }>(
      `/api/messaging/messages/${peerId}${before ? `?before=${before}` : ''}`,
      {},
      'user'
    ),
  getUserNotifications: () => request<{ notifications: any[] }>('/api/messaging/notifications', {}, 'user'),
  clearAllNotificationsApi: () => request('/api/messaging/notifications/read-all', { method: 'POST' }, 'user'),
  deleteNotificationApi: (id: string) => request(`/api/messaging/notifications/${id}`, { method: 'DELETE' }, 'user'),

  // Subscription Access Control & Mobile View Enforcement
  getMyAccess: () => request<{ access: any; mobileQuota: any }>('/api/matrimony/my-access', {}, 'user'),
  viewContactApi: (profileId: string) =>
    request<{ ok: boolean; alreadyViewed: boolean; phone: string; viewsUsed: number; viewsLimit: number; remaining: number }>(
      `/api/matrimony/view-contact/${profileId}`,
      { method: 'POST' },
      'user'
    ),

  // Profile Reporting & Admin Fraud Detection
  reportProfile: (payload: {
    reportedUserId: string;
    reportedUserName?: string;
    reportedMemberId?: string;
    reason: string;
    description: string;
    evidenceUrl?: string;
    redFlag?: boolean;
  }) => request<{ ok: boolean; report: any }>('/api/matrimony/report', { method: 'POST', body: JSON.stringify(payload) }, 'user'),
  getAdminReports: () => request<{ reports: any[]; counts: any; auditLogs: any[] }>('/api/matrimony/admin/reports', {}, 'admin'),
  actionAdminReport: (id: string, payload: { action?: string; adminNotes?: string }) =>
    request<{ report: any }>(`/api/matrimony/admin/reports/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, 'admin'),

  // Gold Coin Welcome Gift Campaign
  getPublicCampaign: () => request<{ campaign: any }>('/api/platform/campaign/public'),
  submitCampaignClaim: (payload: { coupleNames: string; partnerMemberId?: string; marriageDate?: string; notes?: string }) =>
    request<{ ok: boolean; claim: any }>('/api/platform/campaign/claim', { method: 'POST', body: JSON.stringify(payload) }, 'user'),
  getAdminCampaign: () => request<{ campaign: any; claims: any[] }>('/api/platform/campaign/admin', {}, 'admin'),
  patchAdminCampaign: (payload: Record<string, any>) =>
    request<{ campaign: any }>('/api/platform/campaign', { method: 'PATCH', body: JSON.stringify(payload) }, 'admin'),
  actionCampaignClaim: (id: string, status: 'Approved' | 'Rejected' | 'Pending') =>
    request<{ claim: any; approvedCount: number }>(`/api/platform/campaign/claims/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }, 'admin'),

  // Centralized Customer Support & Complaint Management System
  getMyComplaints: () => request<{ complaints: any[]; notifications: any[] }>('/api/support/my-complaints', {}, 'user'),
  raiseComplaint: (payload: { category: string; subject: string; message: string; orderId?: string; contactInfo?: string; files?: File[] }) => {
    const fd = new FormData();
    fd.append('category', payload.category);
    fd.append('subject', payload.subject);
    fd.append('message', payload.message);
    if (payload.orderId) fd.append('orderId', payload.orderId);
    if (payload.contactInfo) fd.append('contactInfo', payload.contactInfo);
    (payload.files || []).forEach((f) => fd.append('attachments', f));
    return request<{ ok: boolean; complaint: any }>('/api/support/complaints', { method: 'POST', body: fd }, 'user');
  },
  getComplaintThread: (id: string) =>
    request<{ complaint: any; messages: any[]; attachments: any[]; history: any[] }>(`/api/support/complaints/${id}`, {}, 'user'),
  sendComplaintMessage: (id: string, message: string, attachment?: File | null) => {
    const fd = new FormData();
    fd.append('message', message);
    if (attachment) fd.append('attachment', attachment);
    return request<{ ok: boolean; message: any }>(`/api/support/complaints/${id}/messages`, { method: 'POST', body: fd }, 'user');
  },
  reopenComplaint: (id: string, reason: string) =>
    request<{ ok: boolean; complaint: any }>(`/api/support/complaints/${id}/reopen`, { method: 'POST', body: JSON.stringify({ reason }) }, 'user'),
  markSupportNotificationsRead: () => request('/api/support/notifications/read-all', { method: 'POST' }, 'user'),

  getAdminComplaints: () => request<{ complaints: any[]; notifications: any[] }>('/api/support/admin/complaints', {}, 'admin'),
  getAdminComplaintDetail: (id: string) =>
    request<{ complaint: any; messages: any[]; attachments: any[]; notes: any[]; history: any[] }>(`/api/support/admin/complaints/${id}`, {}, 'admin'),
  updateAdminComplaint: (id: string, payload: { status?: string; assignedTo?: string; priority?: string; reason?: string }) =>
    request<{ complaint: any }>(`/api/support/admin/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, 'admin'),
  sendAdminComplaintMessage: (id: string, message: string, status?: string, attachment?: File | null) => {
    const fd = new FormData();
    fd.append('message', message);
    if (status) fd.append('status', status);
    if (attachment) fd.append('attachment', attachment);
    return request<{ ok: boolean; message: any; complaint: any }>(`/api/support/admin/complaints/${id}/messages`, { method: 'POST', body: fd }, 'admin');
  },
  addAdminComplaintNote: (id: string, note: string) =>
    request<{ ok: boolean; note: any }>(`/api/support/admin/complaints/${id}/notes`, { method: 'POST', body: JSON.stringify({ note }) }, 'admin'),
  markAdminSupportNotificationsRead: () => request('/api/support/admin/notifications/read-all', { method: 'POST' }, 'admin'),
};
