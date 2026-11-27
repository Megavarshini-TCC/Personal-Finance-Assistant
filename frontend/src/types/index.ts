// ─── Expense Types ─────────────────────────────────────────────────────────────

export interface Expense {
  id: number;
  userId: number;
  category: string;
  amountPaise: number;
  amountRupees: number;
  formattedAmount: string;
  spentOn: string; // YYYY-MM-DD
  note: string | null;
  sourceMessageId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExpenseDto {
  category: string;
  amountRupees: number;
  spentOn: string;
  note?: string;
}

export interface UpdateExpenseDto {
  category?: string;
  amountRupees?: number;
  spentOn?: string;
  note?: string | null;
}

// ─── Budget Types ─────────────────────────────────────────────────────────────

export interface Budget {
  id: number;
  userId: number;
  month: string; // YYYY-MM
  category: string;
  amountPaise: number;
  amountRupees: number;
  formattedBudget: string;
  spentPaise: number;
  formattedSpent: string;
  remainingPaise: number;
  formattedRemaining: string;
  isOverBudget: boolean;
  percentUsed: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetDto {
  month: string;
  category: string;
  amountRupees: number;
}

// ─── Chat Types ───────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: number;
  conversationId: number;
  userId: number;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: number;
  userId: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageResponse {
  reply: string;
  conversationId: number;
  messageId: number;
  toolsUsed: string[];
}

// ─── UI State Types ───────────────────────────────────────────────────────────

export interface UiMessage {
  id: string; // temp client-side ID
  role: MessageRole;
  content: string;
  isTyping?: boolean;
  toolsUsed?: string[];
  createdAt: Date;
}
