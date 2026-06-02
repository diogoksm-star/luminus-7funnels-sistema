export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ApplicationStatus =
  | "new"
  | "approved"
  | "diagnostic"
  | "proposal"
  | "won"
  | "lost";

export type ProcessRunStatus =
  | "not_started"
  | "in_progress"
  | "scheduled"
  | "review"
  | "done"
  | "blocked";

export type DeliveryStatus =
  | "todo"
  | "in_progress"
  | "review"
  | "waiting_client"
  | "done";

export type ReceivableStatus = "planned" | "confirmed" | "received" | "overdue";
