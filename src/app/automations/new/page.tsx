import Link from 'next/link';
import AutomationForm from '@/components/AutomationForm';

export const metadata = { title: '새 자동화 등록 | ON 알림 매니저' };

export default function NewAutomationPage() {
  return (
    <div style={{ maxWidth:680, margin:'0 auto', padding:'32px 16px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:28 }}>
        <Link href="/" style={{ display:'flex', alignItems:'center', justifyContent:'center', width:36, height:36, border:'1px solid #e5e7eb', borderRadius:'8px', color:'#374151', textDecoration:'none', fontSize:18 }}>‹</Link>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, margin:0 }}>새 자동화 등록</h1>
          <p style={{ fontSize:13, color:'#6b7280', margin:0 }}>사전 작업과 알림 발송 조건을 설정하세요</p>
        </div>
      </div>
      <AutomationForm />
    </div>
  );
}
