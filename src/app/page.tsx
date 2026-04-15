import Link from 'next/link';
import { listAutomations } from '@/lib/store';
import AutomationCard from '@/components/AutomationCard';

export const metadata = { title: 'ON 알림 매니저 | 대시보드' };

export default function DashboardPage() {
  const automations = listAutomations();
  const activeCount = automations.filter(a => a.status === 'active').length;
  const pausedCount = automations.filter(a => a.status === 'paused').length;
  const successRate = automations.length === 0 ? 0 : Math.round(
    automations.reduce((sum, a) => {
      const runs = a.runHistory.length;
      const ok = a.runHistory.filter(r => r.status === 'success').length;
      return sum + (runs > 0 ? ok / runs : 0);
    }, 0) / automations.length * 100
  );

  return (
    <div style={{ maxWidth:720, margin:'0 auto', padding:'32px 16px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:800, margin:'0 0 4px' }}>ON 알림 매니저</h1>
          <p style={{ fontSize:14, color:'#6b7280', margin:0 }}>자동화 등록 · 관리 · 피드백 한 곳에서</p>
        </div>
        <Link href="/automations/new" style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'10px 18px', background:'#2563eb', color:'white', borderRadius:'10px', textDecoration:'none', fontSize:14, fontWeight:700 }}>
          + 새 자동화
        </Link>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:12, marginBottom:28 }}>
        {[
          { label:'전체',    value:automations.length, color:'#1e40af', bg:'#eff6ff' },
          { label:'활성',    value:activeCount,        color:'#166534', bg:'#f0fdf4' },
          { label:'일시정지', value:pausedCount,        color:'#92400e', bg:'#fffbeb' },
          { label:'성공률',  value:`${successRate}%`,  color:'#6b21a8', bg:'#faf5ff' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} style={{ background:bg, borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <p style={{ margin:'0 0 4px', fontSize:12, color:'#6b7280', fontWeight:500 }}>{label}</p>
            <p style={{ margin:0, fontSize:24, fontWeight:800, color }}>{value}</p>
          </div>
        ))}
      </div>

      {automations.length === 0 ? (
        <div style={{ background:'white', border:'2px dashed #e5e7eb', borderRadius:'16px', padding:'60px 24px', textAlign:'center' }}>
          <p style={{ fontSize:40, margin:'0 0 12px' }}>🤖</p>
          <p style={{ fontSize:18, fontWeight:700, margin:'0 0 8px' }}>아직 등록된 자동화가 없어요</p>
          <p style={{ fontSize:14, color:'#9ca3af', margin:'0 0 24px' }}>첫 자동화를 등록하고 반복 업무를 자동화해보세요</p>
          <Link href="/automations/new" style={{ display:'inline-block', padding:'12px 28px', background:'#2563eb', color:'white', borderRadius:'10px', textDecoration:'none', fontSize:14, fontWeight:700 }}>
            첫 자동화 등록하기
          </Link>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {automations.map(automation => <AutomationCard key={automation.id} automation={automation} />)}
        </div>
      )}
    </div>
  );
}
