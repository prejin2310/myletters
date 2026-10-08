// Product policy. Creation enforcement currently runs in the authenticated client flow;
// authoritative enforcement should move to a trusted server operation before production.
export const MAX_ACTIVE_DRAFTS = 2;
export const DRAFT_RETENTION_DAYS = 10;
export const DRAFT_WARNING_DAYS = 2;
export const DRAFT_ABANDONED_DAYS = 7;
