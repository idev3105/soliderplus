export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "user" | "admin";
export type AccountStatus = "pending" | "approved" | "rejected";
export type VisitStatus = "pending" | "approved" | "rejected";
export type TimeSlot = "morning" | "afternoon";
export type Relationship =
  | "father"
  | "mother"
  | "spouse"
  | "sibling"
  | "child"
  | "other";

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  cccd: string;
  cccd_front_url: string | null;
  cccd_back_url: string | null;
  role: UserRole;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface Unit {
  id: string;
  name: string;
  code: string | null;
  created_at: string;
}

export interface Soldier {
  id: string;
  user_id: string;
  full_name: string;
  rank: string | null;
  position: string | null;
  unit_id: string | null;
  relationship: Relationship;
  created_at: string;
}

export interface VisitRequest {
  id: string;
  user_id: string;
  soldier_id: string | null;
  soldier_name: string;
  soldier_rank: string | null;
  soldier_unit_id: string | null;
  relationship: Relationship;
  visit_date: string;
  time_slot: TimeSlot;
  reason: string | null;
  status: VisitStatus;
  rejection_reason: string | null;
  qr_code: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

// Extended types with joins
export interface VisitRequestWithUnit extends VisitRequest {
  unit?: Unit | null;
  profile?: Profile | null;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id">>;
      };
      units: {
        Row: Unit;
        Insert: Omit<Unit, "id" | "created_at">;
        Update: Partial<Omit<Unit, "id">>;
      };
      soldiers: {
        Row: Soldier;
        Insert: Omit<Soldier, "id" | "created_at">;
        Update: Partial<Omit<Soldier, "id">>;
      };
      visit_requests: {
        Row: VisitRequest;
        Insert: Omit<
          VisitRequest,
          | "id"
          | "created_at"
          | "status"
          | "qr_code"
          | "reviewed_by"
          | "reviewed_at"
          | "rejection_reason"
        >;
        Update: Partial<Omit<VisitRequest, "id">>;
      };
    };
  };
}
