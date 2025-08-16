export interface CustomerData {
  id: string;
  name: string;
  loanType: string;
  emiAmount: number;
  dueDate: string;
  phoneNumber: string;
  preferredLanguage: 'english' | 'hindi' | 'tamil';
  location: string;
  status: 'pending' | 'called' | 'paid' | 'escalated';
}

export interface DashboardData {
  totalCalls: number;
  payNowResponses: number;
  remindLaterResponses: number;
  alreadyPaidResponses: number;
  agentEscalations: number;
  paymentsCollected: number;
  totalAmount: number;
  languageStats: {
    english: number;
    hindi: number;
    tamil: number;
  };
}

export interface ConversationStep {
  id: string;
  speaker: 'bot' | 'customer';
  message: string;
  timestamp: Date;
  language?: 'english' | 'hindi';
}

export type CustomerResponse = 'pay-now' | 'remind-later' | 'already-paid' | 'need-help' | 'done' | 'custom';