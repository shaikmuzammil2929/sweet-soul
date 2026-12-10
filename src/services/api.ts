const ADMIN_TOKEN_KEY = 'sweet_souls_admin_token';

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function request<T>(url: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> || {}),
  };

  if (auth) {
    const token = getAdminToken();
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
  createRazorpayOrder: (payload: { planId: string; memberId?: string; memberName?: string }) =>
    request<{
      transactionId: string;
      orderId: string;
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
  adminMe: () => request<{ user: any }>('/api/admin/me', {}, true),
  adminLogout: () => request('/api/admin/logout', { method: 'POST' }, true),

  // Admin Sections (Partial Editing)
  getAdminSections: () => request<{ sections: any[] }>('/api/sections', {}, true),
  patchSection: (key: string, body: { fields?: Record<string, any>; enabled?: boolean; title?: string }) =>
    request<{ section: any }>(`/api/sections/${key}`, { method: 'PATCH', body: JSON.stringify(body) }, true),

  // Admin Plans
  getAdminPlans: () => request<{ plans: any[] }>('/api/plans', {}, true),
  patchPlan: (id: string, body: any) =>
    request<{ plan: any }>(`/api/plans/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, true),

  // Admin API Keys, CSV, PEM
  getKeys: () => request<{ keys: any[] }>('/api/admin/integrations/keys', {}, true),
  addKey: (body: { provider: string; label: string; keyId: string; keySecret: string; mode: string }) =>
    request<{ key: any }>('/api/admin/integrations/keys', { method: 'POST', body: JSON.stringify(body) }, true),
  patchKey: (id: string, body: any) =>
    request<{ key: any }>(`/api/admin/integrations/keys/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, true),
  deleteKey: (id: string) =>
    request('/api/admin/integrations/keys/' + id, { method: 'DELETE' }, true),
  testKey: (id: string) =>
    request<{ ok: boolean; message: string; key: any }>(`/api/admin/integrations/keys/${id}/test`, { method: 'POST' }, true),

  previewCsv: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<any>('/api/admin/integrations/csv/preview', { method: 'POST', body: fd }, true);
  },
  importCsv: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<any>('/api/admin/integrations/csv/import', { method: 'POST', body: fd }, true);
  },
  getCsvImports: () => request<{ imports: any[] }>('/api/admin/integrations/csv/imports', {}, true),
  deleteCsvImport: (id: string) =>
    request(`/api/admin/integrations/csv/imports/${id}`, { method: 'DELETE' }, true),

  uploadPem: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ certificate: any }>('/api/admin/integrations/pem/upload', { method: 'POST', body: fd }, true);
  },
  getPemCertificates: () => request<{ certificates: any[] }>('/api/admin/integrations/pem', {}, true),
  deletePem: (id: string) =>
    request(`/api/admin/integrations/pem/${id}`, { method: 'DELETE' }, true),

  // Payments & Monitoring
  getAdminPayments: () => request<{ transactions: any[] }>('/api/payments/admin/list', {}, true),
  refundPayment: (id: string) =>
    request<{ ok: boolean; refundId: string }>(`/api/payments/admin/${id}/refund`, { method: 'POST' }, true),
  getMonitoring: () => request<{ services: any; redisLogs: any[]; auditLogs: any[] }>('/api/admin/monitoring', {}, true),
  testRedis: () => request<{ ok: boolean; status: string; pong?: string; error?: string }>('/api/admin/monitoring/test-redis', { method: 'POST' }, true),

  // Platform Settings, Offers, Broadcast Notifications, AWS S3 Upload
  getPublicSettings: () => request<{ settings: any }>('/api/platform/settings/public'),
  patchSettings: (body: any) =>
    request<{ settings: any }>('/api/platform/settings', { method: 'PATCH', body: JSON.stringify(body) }, true),
  getOffers: () => request<{ offers: any[] }>('/api/platform/offers'),
  createOffer: (body: any) =>
    request<{ offer: any }>('/api/platform/offers', { method: 'POST', body: JSON.stringify(body) }, true),
  deleteOffer: (id: string) =>
    request(`/api/platform/offers/${id}`, { method: 'DELETE' }, true),
  getBroadcastNotifications: () => request<{ notifications: any[] }>('/api/platform/notifications'),
  sendBroadcastNotification: (body: any) =>
    request<{ notification: any }>('/api/platform/notifications', { method: 'POST', body: JSON.stringify(body) }, true),
  deleteBroadcastNotification: (id: string) =>
    request(`/api/platform/notifications/${id}`, { method: 'DELETE' }, true),
  uploadToS3: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ ok: boolean; url: string; key: string }>('/api/platform/s3/upload', { method: 'POST', body: fd }, true);
  },
};
