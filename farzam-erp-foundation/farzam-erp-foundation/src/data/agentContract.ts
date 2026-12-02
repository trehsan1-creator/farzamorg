export type AgentProposalStatus = 'pending_approval' | 'needs_information' | 'rejected' | 'approved';
export type AgentProposalKind = 'sales.invoice' | 'expense.create' | 'purchase.create';

export interface AgentProposalField {
  label: string;
  value: string;
  tone?: 'normal' | 'warning';
}

export interface AgentProposalEffect {
  label: string;
  value: string;
}

export interface AgentProposal {
  id: string;
  kind: AgentProposalKind;
  title: string;
  source: string;
  counterparty: string;
  amountIrr: number;
  createdAt: string;
  confidence: number;
  status: AgentProposalStatus;
  fields: AgentProposalField[];
  effects: AgentProposalEffect[];
  version: number;
  idempotencyKey: string;
}

/**
 * Shared client-side shape guard for proposal previews.
 * Server-side validation remains authoritative before any write.
 */
export function validateAgentProposal(proposal: AgentProposal): string[] {
  const errors: string[] = [];
  if (!proposal.id || !proposal.idempotencyKey) errors.push('شناسه پیشنهاد یا کلید idempotency ناقص است.');
  if (!proposal.kind || !proposal.title) errors.push('نوع عملیات و عنوان پیشنهاد الزامی است.');
  if (!Number.isSafeInteger(proposal.amountIrr) || proposal.amountIrr < 0) errors.push('مبلغ باید عدد صحیح ریال و نامنفی باشد.');
  if (!Number.isFinite(proposal.confidence) || proposal.confidence < 0 || proposal.confidence > 100) errors.push('درصد اطمینان نامعتبر است.');
  if (!Number.isInteger(proposal.version) || proposal.version < 1) errors.push('نسخه پیشنهاد نامعتبر است.');
  return errors;
}

export function proposalIdempotencyKey(source: string, operation: AgentProposalKind, version = 1): string {
  return `${source.trim().toLowerCase()}:${operation}:v${version}`;
}
