import Link from 'next/link';
import { Automation } from '@/lib/types';
import StatusBadge from './StatusBadge';

const CHANNEL_ICON: Record<string, string> = { email: '📧', slack: '💬', kakao: '💛' };
const FREQ_LABEL: Record<string, string> = { daily: '매일', weekly: '매주', monthly: '매월' };
const DAY_LABELS = ['일','월','화','수','목','금','토'];

function formatNextRun(iso?: string): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('ko-KR', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

export default function AutomationCard({ automation }: { automation: Automation }) {
  const { id, name, description, status, trigger, delivery, nextRunAt, runHistory } = automation;
  const lastRun = runHistory[0];
  const successCount = runHistory.filter(r => r.status === 'success').length;

  return (
    <Link href={`/automations/${id}`} style={{ display:'block', background:'white', border:'1px solid #e5e7eb', borderRadius:'12px', padding:'20px 24px', textDecoration:'none', color:'inherit' }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
            <StatusBadge status={status} />
            <span style={{ fontSize:12, color:'#9ca3af' }}>{CHANNEL_ICON[delivery.channel]} {delivery.channel}</span>
          </div>
          <h2 style={{ fontSize:16, fontWeight:700, margin:'0 0 4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{name}</h2>
          {description && <p style={{ fontSize:13, color:'#6b7280', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{description}</p>}
        </div>
        <span style={{ fontSize:20, flexShrink:0 }}>›</span>
      </div>
      <div style={{ marginTop:16, display:'flex', gap:24, fontSize:13, color:'#6b7280', flexWrap:'wrap' }}>
        <span>🔁 {FREQ_LABEL[trigger.frequency]}{trigger.frequency==='weekly'&&trigger.daysOfWeek.length>0?` (${trigger.daysOfWeek.map(d=>DAY_LABELS[d]).join(', ')})`:''} {trigger.time}</span>
        <span>⏭ 다음: {formatNextRun(nextRunAt)}</span>
        {lastRun && <span>{lastRun.status==='success'?'✅':'❌'} 마지막: {lastRun.status==='success'?'성공':'실패'}</span>}
        <span>📊 성공 {successCount}회</span>
      </div>
    </Link>
  );
}
