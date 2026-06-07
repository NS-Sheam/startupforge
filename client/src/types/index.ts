export interface User {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: "founder" | "collaborator" | "admin";
  isBlocked: boolean;
  isPremium: boolean;
  skills: string[];
  bio: string;
  createdAt: string;
}

export interface Startup {
  _id: string;
  startup_name: string;
  logo: string;
  industry: string;
  description: string;
  funding_stage: string;
  founder_email: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface Opportunity {
  _id: string;
  startup_id: string | Startup;
  startup_name: string;
  founder_email: string;
  role_title: string;
  required_skills: string[];
  work_type: "remote" | "onsite" | "hybrid";
  commitment_level: "full-time" | "part-time" | "contract";
  deadline: string;
  industry: string;
  createdAt: string;
}

export interface Application {
  _id: string;
  opportunity_id: string | Opportunity;
  applicant_email: string;
  portfolio_link: string;
  motivation: string;
  status: "pending" | "accepted" | "rejected";
  applied_at: string;
}

export interface Payment {
  _id: string;
  user_email: string;
  amount: number;
  transaction_id: string;
  payment_status: "pending" | "completed" | "failed";
  paid_at: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}
