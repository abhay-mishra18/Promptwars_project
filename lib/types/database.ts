export type UserRole = "candidate" | "hr" | "admin";

export type RequestedRole = "candidate" | "hr" | null;

export type HrApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | null;

export type OfferStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  requested_role: RequestedRole;
  hr_approval_status: HrApprovalStatus;
  phone: string | null;
  headline: string | null;
  company_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Offer {
  id: string;
  unique_offer_id: string;
  candidate_id: string;
  company_name: string;
  hr_email: string | null;
  role_title: string;
  location: string;
  ctc_annual: number;
  joining_date: string;
  status: OfferStatus;
  verification_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OfferWithCandidate extends Offer {
  candidate: {
    full_name: string;
    email: string;
    headline: string | null;
  } | null;
}
