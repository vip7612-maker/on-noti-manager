import { AutomationStatus } from '@/lib/types';

const CONFIG: Record<AutomationStatus, { label: string; color: string; bg: string }> = {
  active:   { label: '활성',    color: '#166534', bg: '#dcfce7' },
  paused:   { label: '일시정지', color: '#92400e', bg: '#fef3c7' },
  inactive: { label: '비활성',  color: '#374151', bg: '#f3f4f6' },
};

export default function StatusBadge({ status }: { status: AutomationStatus }) {
  const { label, color, bg } = CONFIG[status];
  return (
    <span style={{ display:'inline-block', padding:'2px 10px', borderRadius:'999px', fontSize:'12px', fontWeight:600, color, background:bg }}>
      {label}
    </span>
  );
}
