'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAutomation, updateAutomationStatus, deleteAutomation, applyFeedback } from './store';
import { CreateAutomationInput, FeedbackAction, PreProcessTask, FrequencyType, DeliveryChannel } from './types';

export async function createAutomationAction(formData: FormData) {
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const frequency = formData.get('frequency') as FrequencyType;
  const daysOfWeekRaw = formData.getAll('daysOfWeek') as string[];
  const time = formData.get('time') as string;
  const startDate = formData.get('startDate') as string;
  const endDate = (formData.get('endDate') as string) || undefined;
  const channel = formData.get('channel') as DeliveryChannel;
  const recipient = formData.get('recipient') as string;
  const subject = (formData.get('subject') as string) || undefined;
  const messageTemplate = formData.get('messageTemplate') as string;
  const preTaskLabels = formData.getAll('preTaskLabel') as string[];
  const preTaskTypes = formData.getAll('preTaskType') as string[];

  if (!name || !time || !startDate || !channel || !recipient || !messageTemplate) {
    throw new Error('필수 항목을 모두 입력해주세요.');
  }

  const preTasks: PreProcessTask[] = preTaskLabels
    .map((label, i) => ({
      id: `task-${Date.now()}-${i}`,
      type: (preTaskTypes[i] || 'custom') as PreProcessTask['type'],
      label,
      config: {},
    }))
    .filter((t) => t.label.trim() !== '');

  const input: CreateAutomationInput = {
    name,
    description: description || undefined,
    trigger: { frequency, daysOfWeek: daysOfWeekRaw.map(Number), time, startDate, endDate },
    preTasks,
    delivery: { channel, recipient, subject, messageTemplate },
  };

  createAutomation(input);
  revalidatePath('/');
  redirect('/');
}

export async function toggleAutomationStatusAction(id: string, currentStatus: string) {
  const next = currentStatus === 'active' ? 'paused' : 'active';
  updateAutomationStatus(id, next as 'active' | 'inactive' | 'paused');
  revalidatePath('/');
  revalidatePath(`/automations/${id}`);
}

export async function deleteAutomationAction(id: string) {
  deleteAutomation(id);
  revalidatePath('/');
  redirect('/');
}

export async function applyFeedbackAction(id: string, action: FeedbackAction) {
  applyFeedback(id, action);
  revalidatePath('/');
  revalidatePath(`/automations/${id}`);
}
