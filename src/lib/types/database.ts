/**
 * Old Skull Association · Database types
 *
 * Hand-curated to match `supabase/migrations/*.sql`.
 * Regenerate with `supabase gen types typescript --project-id <id> > src/lib/types/database.gen.ts`
 * once a real project is provisioned, then keep this file as the public-facing alias.
 */

export type MemberStatus = "active" | "inactive" | "suspended";
export type MemberRole =
  | "member"
  | "chairperson"
  | "secretary"
  | "treasurer"
  | "organizer"
  | "admin";

export type PaymentMethod = "mobile_money" | "card" | "cash" | "bank_transfer";
export type ContributionStatus = "pending" | "paid" | "failed" | "refunded";

export type WelfareType =
  | "childbirth"
  | "naming"
  | "wedding"
  | "funeral"
  | "illness"
  | "accident"
  | "emergency"
  | "other";

export type WelfareStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "disbursed"
  | "cancelled";

export type ExpenseCategory =
  | "welfare"
  | "event"
  | "administration"
  | "communication"
  | "other";

export type EventType =
  | "annual_get_together"
  | "meeting"
  | "special"
  | "other";

export type EventStatus = "planned" | "ongoing" | "completed" | "cancelled";

export type DocumentType =
  | "bylaw"
  | "minutes"
  | "financial_report"
  | "event"
  | "other";

export type NotificationType = "email" | "whatsapp" | "in_app";
export type NotificationStatus = "pending" | "sent" | "failed" | "skipped";

export interface Member {
  id: string;
  user_id: string | null;
  membership_number: string | null;
  full_name: string;
  email: string;
  phone: string;
  alternative_phone: string | null;
  whatsapp_phone: string | null;
  date_of_birth: string | null;
  business_name: string | null;
  business_type: string | null;
  business_phone: string | null;
  business_website: string | null;
  residential_address: string | null;
  hometown: string | null;
  profile_photo: string | null;
  bio: string | null;
  join_date: string;
  status: MemberStatus;
  is_admin: boolean;
  role: MemberRole;
  privacy_show_phone: boolean;
  privacy_show_email: boolean;
  privacy_show_business: boolean;
  privacy_show_address: boolean;
  notify_email: boolean;
  notify_whatsapp: boolean;
  referral_code: string;
  referred_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Contribution {
  id: string;
  member_id: string;
  amount: number;
  month: string;
  payment_method: PaymentMethod | null;
  transaction_id: string | null;
  reference: string | null;
  status: ContributionStatus;
  paid_at: string | null;
  recorded_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface WelfareRequest {
  id: string;
  member_id: string;
  request_type: WelfareType;
  title: string;
  description: string;
  amount_requested: number | null;
  amount_approved: number | null;
  amount_disbursed: number | null;
  beneficiary_name: string | null;
  event_date: string | null;
  status: WelfareStatus;
  admin_notes: string | null;
  supporting_docs: unknown[];
  request_date: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  disbursed_at: string | null;
  disbursed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  reference_type: "welfare_request" | "event" | "manual" | null;
  reference_id: string | null;
  receipt_url: string | null;
  paid_to: string | null;
  approved_by: string | null;
  recorded_by: string | null;
  expense_date: string;
  created_at: string;
  updated_at: string;
}

export interface EventRow {
  id: string;
  title: string;
  description: string | null;
  event_type: EventType;
  event_date: string;
  event_time: string | null;
  location: string | null;
  budget: number | null;
  actual_cost: number | null;
  cover_photo: string | null;
  status: EventStatus;
  is_public: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventRsvp {
  id: string;
  event_id: string;
  member_id: string;
  attending: boolean;
  guests_count: number;
  dietary_restrictions: string | null;
  note: string | null;
  responded_at: string;
}

export interface EventTask {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  assignee_id: string | null;
  due_date: string | null;
  status: "pending" | "in_progress" | "done" | "blocked";
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author_id: string | null;
  pinned: boolean;
  is_public: boolean;
  send_email: boolean;
  send_whatsapp: boolean;
  created_at: string;
  updated_at: string;
  published_at: string;
}

export interface DocumentRow {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_size: number | null;
  mime_type: string | null;
  document_type: DocumentType;
  is_public: boolean;
  uploaded_by: string | null;
  uploaded_at: string;
}

export interface NotificationRow {
  id: string;
  member_id: string | null;
  type: NotificationType;
  template: string | null;
  subject: string | null;
  content: string | null;
  metadata: Record<string, unknown>;
  status: NotificationStatus;
  error: string | null;
  sent_at: string | null;
  created_at: string;
}

export interface TreasurySummary {
  total_collected: number;
  total_spent: number;
  balance: number;
  active_members: number;
  welfare_disbursed_count: number;
  welfare_disbursed_total: number;
}
