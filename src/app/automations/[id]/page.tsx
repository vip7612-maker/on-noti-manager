import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getAutomation } from '@/lib/store';
import { deleteAutomationAction, toggleAutomationStatusAction } from '@/lib/actions';
import StatusBadge from '@/components/StatusBadge';
import FeedbackButtons from '@/components/FeedbackButtons';
import { FeedbackAction } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const automation = getAutomation(id);
  return { title: automation ? `${automation.name} | ON 알림 매니저` : '자동화 상세' };
}

const FREQ_LABEL: Record<string, string> = { daily:'매일', weekly:'매주', monthly:'매월' };
const DAY_LABELS = ['일','월','화','수','목','금','토'];
const CHANNEL_ICON: Record<string, string> = { email:'📧', slack:'💬', kakao:'💛' };
const TASK_TYPE_LABEL: Record<string, string> = { create_doc:'문서 생성', create_folder:'폴더 생성', scrape_web:'웹 스크래핑', aggregate_data:'데이터 취합', custom:'기타' };

function formatDate(iso?: string) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('ko-KR', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

const sec = { background:'white', border:'1px solid #e5e7eb', borderRadius:'12px', padding:'20px 24px', marginBottom:'16px' };
const row = { display:'flex' as const, justifyContent:'space-between' as const, alignItems:'center' as const, padding:'10px 0', borderBottom:'1px solid #f3f4f6', fontSize:'14px' };

export default async function AutomationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const automation = getAutomation(id);
  if (!automation) notFound();

  const { name, description, status, trigger, preTasks, delivery, feedbackHistory, runHistory, nextRunAt, lastRunAt } = automation;

  return (
    <div style={{ maxWidth:680, margin:'0 auto', padding:'32px 16px' }}>
      <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:24 }}>
        <Link href="/" style={{ display:'flex', alignItems:'center', justifyContent:'center', width:36, height:36, border:'1px solid #e5e7eb', borderRadius:'8px', color:'#374151', textDecoration:'none', fontSize:18, flexShrink:0, marginTop:2 }}>‹</Link>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}><StatusBadge status={status} /></div>
          <h1 style={{ fontSize:22, fontWeight:800, margin:'0 0 4px' }}>{name}</h1>
          {description && <p style={{ fontSize:14, color:'#6b7280', margin:0 }}>{description}</p>}
        </div>
      </div>

      {/* 피드백 */}
      <div style={sec}>
        <h2 style={{ fontSize:15, fontWeight:700, marginBottom:14 }}>피드백</h2>
        <FeedbackButtons automationId={id} />
        <div style={{ marginTop:16, padding:'12px', background:'#f9fafb', borderRadius:'8px' }}>
          <p style={{ fontSize:12, color:'#9ca3af', margin:'0 0 6px' }}>외부 링크 (메시지 버튼 연동용):</p>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {(['continue','skip_once','pause','stop'] as FeedbackAction[]).map(a => (
              <a key={a} href={`/api/feedback/${id}?action=${a}`} style={{ fontSize:12, color:'#2563eb', padding:'4px 8px', border:'1px solid #bfdbfe', borderRadius:'6px' }}>{a}</a>
            ))}
          </div>
        </div>
      </div>

      {/* 트리거 */}
      <div style={sec}>
        <h2 style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>트리거</h2>
        <div style={row}><span style={{ color:'#6b7280' }}>반복 주기</span><span>{FREQ_LABEL[trigger.frequency]}{trigger.frequency==='weekly'&&trigger.daysOfWeek.length>0?` (${trigger.daysOfWeek.map(d=>DAY_LABELS[d]).join(', ')}요일)`:''}</span></div>
        <div style={row}><span style={{ color:'#6b7280' }}>실행 시간</span><span>{trigger.time}</span></div>
        <div style={row}><span style={{ color:'#6b7280' }}>기간</span><span>{trigger.startDate} ~ {trigger.endDate ?? '종료일 없음'}</span></div>
        <div style={row}><span style={{ color:'#6b7280' }}>다음 실행</span><span style={{ fontWeight:600 }}>{formatDate(nextRunAt)}</span></div>
        <div style={{ ...row, borderBottom:'none' }}><span style={{ color:'#6b7280' }}>마지막 실행</span><span>{formatDate(lastRunAt)}</span></div>
      </div>

      {/* 사전 작업 */}
      {preTasks.length > 0 && (
        <div style={sec}>
          <h2 style={{ fontSize:15, fontWeight:700, marginBottom:12 }}>사전 작업</h2>
          {preTasks.map((task, i) => (
            <div key={task.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:i<preTasks.length-1?'1px solid #f3f4f6':'none' }}>
              <span style={{ width:24, height:24, background:'#eff6ff', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, flexShrink:0 }}>{i+1}</span>
              <div><p style={{ margin:0, fontSize:14, fontWeight:600 }}>{task.label}</p><p style={{ margin:0, fontSize:12, color:'#9ca3af' }}>{TASK_TYPE_LABEL[task.type]}</p></div>
            </div>
          ))}
        </div>
      )}

      {/* 발송 설정 */}
      <div style={sec}>
        <h2 style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>발송 설정</h2>
        <div style={row}><span style={{ color:'#6b7280' }}>채널</span><span>{CHANNEL_ICON[delivery.channel]} {delivery.channel}</span></div>
        <div style={row}><span style={{ color:'#6b7280' }}>수신자</span><span>{delivery.recipient}</span></div>
        {delivery.subject && <div style={row}><span style={{ color:'#6b7280' }}>제목</span><span>{delivery.subject}</span></div>}
        <div style={{ padding:'10px 0' }}>
          <p style={{ margin:'0 0 6px', color:'#6b7280', fontSize:13 }}>메시지 템플릿</p>
          <pre style={{ margin:0, padding:'12px', background:'#f9fafb', borderRadius:'8px', fontSize:13, whiteSpace:'pre-wrap', wordBreak:'break-all' }}>{delivery.messageTemplate}</pre>
        </div>
      </div>

      {/* 실행 이력 */}
      {runHistory.length > 0 && (
        <div style={sec}>
          <h2 style={{ fontSize:15, fontWeight:700, marginBottom:12 }}>실행 이력 (최근 10회)</h2>
          {runHistory.slice(0,10).map((run,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:i<Math.min(runHistory.length,10)-1?'1px solid #f3f4f6':'none' }}>
              <span>{run.status==='success'?'✅':run.status==='skipped'?'⏭':'❌'}</span>
              <span style={{ flex:1, fontSize:13 }}>{formatDate(run.runAt)}</span>
              <span style={{ fontSize:12, color:'#9ca3af' }}>{run.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* 피드백 이력 */}
      {feedbackHistory.length > 0 && (
        <div style={sec}>
          <h2 style={{ fontSize:15, fontWeight:700, marginBottom:12 }}>피드백 이력</h2>
          {feedbackHistory.slice(0,5).map((fb,i) => (
            <div key={i} style={{ display:'flex', gap:12, padding:'8px 0', borderBottom:i<Math.min(feedbackHistory.length,5)-1?'1px solid #f3f4f6':'none', fontSize:13 }}>
              <span style={{ color:'#6b7280' }}>{formatDate(fb.timestamp)}</span>
              <span style={{ fontWeight:600 }}>{fb.action}</span>
            </div>
          ))}
        </div>
      )}

      {/* 액션 */}
      <div style={{ display:'flex', gap:10, marginTop:8 }}>
        <form action={async () => { 'use server'; await toggleAutomationStatusAction(id, status); }} style={{ flex:1 }}>
          <button type="submit" style={{ width:'100%', padding:'12px', border:'1px solid #d1d5db', borderRadius:'10px', background:'white', cursor:'pointer', fontSize:14, fontWeight:600, color:'#374151' }}>
            {status==='active'?'⏸ 일시 정지':'▶ 활성화'}
          </button>
        </form>
        <form action={async () => { 'use server'; await deleteAutomationAction(id); }}>
          <button type="submit" style={{ padding:'12px 20px', border:'1px solid #fca5a5', borderRadius:'10px', background:'#fef2f2', cursor:'pointer', fontSize:14, fontWeight:600, color:'#dc2626' }}>삭제</button>
        </form>
      </div>
    </div>
  );
}
