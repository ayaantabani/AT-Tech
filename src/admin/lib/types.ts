export interface ProjectCount {
  slug: string;
  name: string;
  count: number;
}

export interface Bucket {
  label: string;
  count: number;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  project_type: string | null;
  budget: string | null;
  email_status: 'pending' | 'sent' | 'failed';
  email_error: string | null;
  is_read: boolean;
  created_at: string;
}

export interface MessagesResponse {
  messages: ContactMessage[];
  pagination: Pagination;
  filters: { status: string; search: string; from: string; to: string };
}

export interface DownloadEvent {
  id: number;
  project_slug: string;
  project_name: string;
  status: string;
  created_at: string;
}

export interface DownloadSummary {
  total: number;
  byProject: ProjectCount[];
  daily: Bucket[];
  weekly: Bucket[];
  monthly: Bucket[];
  mostPopular: ProjectCount | null;
}

export interface DownloadsResponse {
  downloads: DownloadEvent[];
  summary: DownloadSummary;
  pagination: Pagination;
  filters: { project: string; from: string; to: string };
}

export interface DashboardStats {
  totals: {
    downloads: number;
    downloadsToday: number;
    downloadsThisMonth: number;
    messages: number;
    unreadMessages: number;
    visits: number;
    mostDownloadedProject: ProjectCount | null;
  };
  charts: {
    downloadsDaily: Bucket[];
    downloadsMonthly: Bucket[];
    downloadsByProject: ProjectCount[];
    messagesDaily: Bucket[];
  };
  recent: Array<{
    type: 'download' | 'message';
    title: string;
    detail: string;
    createdAt: string;
  }>;
}

export interface AnalyticsResponse {
  totalVisits: number;
  contactSubmissions: number;
  sessionsLast90Days: number;
  popularPages: Array<{ label: string; count: number }>;
  projectPages: Array<{ label: string; count: number }>;
  daily: Bucket[];
  monthly: Bucket[];
}
