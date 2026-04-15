'use client';

import { useTransition } from 'react';
import { applyFeedbackAction } from '@/lib/actions';
import { FeedbackAction } from '@/lib/types';

const BUTTONS = [
  { action: 'continue'  as FeedbackAction, label: '계속 받기',     color: '#166534', bg: '#dcfce7' },
  { action: 'skip_once' as FeedbackAction, label: '1회 건너뛰기',  color: '#92400e', bg: '#fef3c7' },
  { action: 'pause'     as FeedbackAction, label: '일시 정지',     color: '#1e40af', bg: '#dbeafe' },
  { action: 'stop'      as FeedbackAction, label: '종료',          color: '#991b1b', bg: '#fee2e2' },
];

export default function FeedbackButtons({ automationId }: { automationId: string }) {
  const [isPending, startTransition] = useTransition();

  function handleClick(action: FeedbackAction, label: string) {
    if (!confirm(`"${label}" 처리하시겠습니까?`)) return;
    startTransition(() => applyFeedbackAction(automationId, action));
  }

  return (
    <div>
      <p style={{ fontSize:13, color:'#6b7280', marginBottom:12 }}>이 자동화에 대한 피드백을 선택하세요:</p>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        {BUTTONS.map(({ action, label, color, bg }) => (
          <button key={action} disabled={isPending} onClick={() => handleClick(action, label)}
            style={{ padding:'8px 16px', borderRadius:'8px', border:'none', cursor:isPending?'not-allowed':'pointer', fontSize:14, fontWeight:600, color, background:bg, opacity:isPending?0.6:1 }}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
