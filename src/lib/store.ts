import { Automation, CreateAutomationInput, FeedbackAction } from './types';

const globalStore = globalThis as typeof globalThis & {
  __automations?: Map<string, Automation>;
};

function getStore(): Map<string, Automation> {
  if (!globalStore.__automations) {
    globalStore.__automations = new Map();
    const sample = makeSampleAutomation();
    globalStore.__automations.set(sample.id, sample);
  }
  return globalStore.__automations;
}

function makeSampleAutomation(): Automation {
  const now = new Date().toISOString();
  return {
    id: 'sample-001',
    name: '주간 팀 회의 자료 알림',
    description: '매주 월요일 오전 9시, 팀 회의 자료를 Google Drive에 생성 후 Slack으로 알림 발송',
    status: 'active',
    trigger: {
      frequency: 'weekly',
      daysOfWeek: [1],
      time: '09:00',
      startDate: '2026-04-14',
    },
    preTasks: [
      {
        id: 'task-001',
        type: 'create_doc',
        label: 'Google Drive 주간 회의록 문서 생성',
        config: { folder: '팀 회의록', template: '주간 회의 템플릿' },
      },
    ],
    delivery: {
      channel: 'slack',
      recipient: '#team-general',
      subject: '주간 회의 자료 준비 완료',
      messageTemplate: '안녕하세요! 이번 주 회의 자료가 준비되었습니다. {{doc_link}} 확인 후 참석 부탁드립니다.',
    },
    feedbackHistory: [],
    runHistory: [{ runAt: now, status: 'success', message: '메시지 발송 완료' }],
    nextRunAt: '2026-04-21T09:00:00.000Z',
    lastRunAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

function generateId(): string {
  return `auto-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function computeNextRun(trigger: Automation['trigger']): string {
  const now = new Date();
  const [h, m] = trigger.time.split(':').map(Number);
  const next = new Date(now);
  next.setHours(h, m, 0, 0);

  if (trigger.frequency === 'daily') {
    if (next <= now) next.setDate(next.getDate() + 1);
  } else if (trigger.frequency === 'weekly') {
    const days = trigger.daysOfWeek.length ? trigger.daysOfWeek : [1];
    for (let i = 0; i <= 7; i++) {
      const candidate = new Date(next);
      candidate.setDate(next.getDate() + i);
      if (days.includes(candidate.getDay()) && candidate > now) {
        next.setTime(candidate.getTime());
        break;
      }
    }
  } else if (trigger.frequency === 'monthly') {
    if (next <= now) next.setMonth(next.getMonth() + 1);
  }
  return next.toISOString();
}

export function listAutomations(): Automation[] {
  return Array.from(getStore().values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getAutomation(id: string): Automation | undefined {
  return getStore().get(id);
}

export function createAutomation(input: CreateAutomationInput): Automation {
  const now = new Date().toISOString();
  const automation: Automation = {
    ...input,
    id: generateId(),
    status: 'active',
    feedbackHistory: [],
    runHistory: [],
    nextRunAt: computeNextRun(input.trigger),
    createdAt: now,
    updatedAt: now,
  };
  getStore().set(automation.id, automation);
  return automation;
}

export function updateAutomationStatus(id: string, status: Automation['status']): Automation | undefined {
  const store = getStore();
  const automation = store.get(id);
  if (!automation) return undefined;
  const updated = { ...automation, status, updatedAt: new Date().toISOString() };
  store.set(id, updated);
  return updated;
}

export function applyFeedback(id: string, action: FeedbackAction): Automation | undefined {
  const store = getStore();
  const automation = store.get(id);
  if (!automation) return undefined;

  const feedbackRecord = { action, timestamp: new Date().toISOString() };
  let status = automation.status;
  let nextRunAt = automation.nextRunAt;

  switch (action) {
    case 'continue':
      status = 'active';
      nextRunAt = computeNextRun(automation.trigger);
      break;
    case 'skip_once':
      status = 'active';
      if (automation.nextRunAt) {
        const next = new Date(automation.nextRunAt);
        if (automation.trigger.frequency === 'daily') next.setDate(next.getDate() + 1);
        else if (automation.trigger.frequency === 'weekly') next.setDate(next.getDate() + 7);
        else if (automation.trigger.frequency === 'monthly') next.setMonth(next.getMonth() + 1);
        nextRunAt = next.toISOString();
      }
      break;
    case 'pause':
      status = 'paused';
      break;
    case 'stop':
      status = 'inactive';
      nextRunAt = undefined;
      break;
  }

  const updated: Automation = {
    ...automation,
    status,
    nextRunAt,
    feedbackHistory: [feedbackRecord, ...automation.feedbackHistory],
    updatedAt: new Date().toISOString(),
  };
  store.set(id, updated);
  return updated;
}

export function deleteAutomation(id: string): boolean {
  return getStore().delete(id);
}
