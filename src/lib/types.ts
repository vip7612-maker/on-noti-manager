export type AutomationStatus = 'active' | 'inactive' | 'paused';

export type FrequencyType = 'daily' | 'weekly' | 'monthly';

export type DeliveryChannel = 'email' | 'slack' | 'kakao';

export type FeedbackAction = 'continue' | 'skip_once' | 'pause' | 'stop';

export type PreProcessTaskType = 'create_doc' | 'create_folder' | 'scrape_web' | 'aggregate_data' | 'custom';

export interface PreProcessTask {
  id: string;
  type: PreProcessTaskType;
  label: string;
  config: Record<string, string>;
}

export interface Trigger {
  frequency: FrequencyType;
  daysOfWeek: number[]; // 0=Sun ~ 6=Sat
  time: string; // "HH:MM"
  startDate: string; // "YYYY-MM-DD"
  endDate?: string;
}

export interface Delivery {
  channel: DeliveryChannel;
  recipient: string;
  subject?: string;
  messageTemplate: string;
}

export interface FeedbackRecord {
  action: FeedbackAction;
  timestamp: string;
  note?: string;
}

export interface RunRecord {
  runAt: string;
  status: 'success' | 'failure' | 'skipped';
  message?: string;
}

export interface Automation {
  id: string;
  name: string;
  description?: string;
  status: AutomationStatus;
  trigger: Trigger;
  preTasks: PreProcessTask[];
  delivery: Delivery;
  feedbackHistory: FeedbackRecord[];
  runHistory: RunRecord[];
  nextRunAt?: string;
  lastRunAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type CreateAutomationInput = Omit<
  Automation,
  'id' | 'status' | 'feedbackHistory' | 'runHistory' | 'nextRunAt' | 'lastRunAt' | 'createdAt' | 'updatedAt'
>;
