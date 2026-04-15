'use client';

import { useState, useTransition } from 'react';
import { createAutomationAction } from '@/lib/actions';

const input = { width:'100%', padding:'8px 12px', border:'1px solid #d1d5db', borderRadius:'8px', fontSize:'14px', outline:'none', boxSizing:'border-box' as const };
const label = { display:'block', fontSize:'13px', fontWeight:600, color:'#374151', marginBottom:'6px' };
const section = { background:'white', border:'1px solid #e5e7eb', borderRadius:'12px', padding:'20px 24px', marginBottom:'16px' };

const DAY_LABELS = [{ value:0,label:'일'},{value:1,label:'월'},{value:2,label:'화'},{value:3,label:'수'},{value:4,label:'목'},{value:5,label:'금'},{value:6,label:'토'}];

export default function AutomationForm() {
  const [isPending, startTransition] = useTransition();
  const [frequency, setFrequency] = useState('weekly');
  const [preTasks, setPreTasks] = useState<{label:string;type:string}[]>([]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => createAutomationAction(fd));
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={section}>
        <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>기본 정보</h2>
        <div style={{ marginBottom:16 }}><label style={label}>자동화 이름 *</label><input name="name" required style={input} placeholder="예: 주간 팀 회의 자료 알림" /></div>
        <div><label style={label}>설명</label><textarea name="description" rows={2} style={{ ...input, resize:'vertical' }} placeholder="이 자동화가 하는 일을 간단히 설명해주세요" /></div>
      </div>

      <div style={section}>
        <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>트리거 (언제)</h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
          <div><label style={label}>반복 주기 *</label>
            <select name="frequency" required value={frequency} onChange={e=>setFrequency(e.target.value)} style={input}>
              <option value="daily">매일</option><option value="weekly">매주</option><option value="monthly">매월</option>
            </select>
          </div>
          <div><label style={label}>실행 시간 *</label><input name="time" type="time" required defaultValue="09:00" style={input} /></div>
        </div>
        {frequency==='weekly' && (
          <div style={{ marginBottom:16 }}>
            <label style={label}>실행 요일</label>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {DAY_LABELS.map(({value,label:dl})=>(
                <label key={value} style={{ display:'flex', alignItems:'center', gap:4, padding:'6px 12px', border:'1px solid #d1d5db', borderRadius:'8px', cursor:'pointer', fontSize:13 }}>
                  <input type="checkbox" name="daysOfWeek" value={value} />{dl}
                </label>
              ))}
            </div>
          </div>
        )}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div><label style={label}>시작일 *</label><input name="startDate" type="date" required defaultValue={new Date().toISOString().slice(0,10)} style={input} /></div>
          <div><label style={label}>종료일 (선택)</label><input name="endDate" type="date" style={input} /></div>
        </div>
      </div>

      <div style={section}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <h2 style={{ fontSize:16, fontWeight:700 }}>사전 작업 (선택)</h2>
          <button type="button" onClick={()=>setPreTasks(p=>[...p,{label:'',type:'custom'}])}
            style={{ padding:'6px 14px', border:'1px dashed #9ca3af', borderRadius:'8px', background:'transparent', cursor:'pointer', fontSize:13, color:'#6b7280' }}>+ 작업 추가</button>
        </div>
        {preTasks.length===0 && <p style={{ fontSize:13, color:'#9ca3af', textAlign:'center', padding:'16px 0' }}>알림 전 수행할 사전 작업을 추가하세요</p>}
        {preTasks.map((task,i)=>(
          <div key={i} style={{ display:'flex', gap:8, marginBottom:10, alignItems:'center' }}>
            <select name="preTaskType" value={task.type} onChange={e=>setPreTasks(p=>p.map((t,j)=>j===i?{...t,type:e.target.value}:t))} style={{ ...input, width:'160px', flexShrink:0 }}>
              <option value="create_doc">문서 생성</option><option value="create_folder">폴더 생성</option>
              <option value="scrape_web">웹 스크래핑</option><option value="aggregate_data">데이터 취합</option><option value="custom">기타</option>
            </select>
            <input name="preTaskLabel" value={task.label} onChange={e=>setPreTasks(p=>p.map((t,j)=>j===i?{...t,label:e.target.value}:t))} style={{ ...input, flex:1 }} placeholder="작업 설명" />
            <button type="button" onClick={()=>setPreTasks(p=>p.filter((_,j)=>j!==i))}
              style={{ padding:'8px 12px', border:'1px solid #fca5a5', borderRadius:'8px', background:'#fef2f2', color:'#dc2626', cursor:'pointer', fontSize:13, flexShrink:0 }}>삭제</button>
          </div>
        ))}
      </div>

      <div style={section}>
        <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>발송 설정 (어떻게)</h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
          <div><label style={label}>발송 채널 *</label>
            <select name="channel" required style={input}><option value="slack">Slack</option><option value="email">이메일</option><option value="kakao">카카오톡</option></select>
          </div>
          <div><label style={label}>수신자 *</label><input name="recipient" required style={input} placeholder="Slack: #channel, 이메일: address@example.com" /></div>
        </div>
        <div style={{ marginBottom:16 }}><label style={label}>제목 (이메일 전용)</label><input name="subject" style={input} placeholder="이메일 제목" /></div>
        <div>
          <label style={label}>메시지 템플릿 *</label>
          <textarea name="messageTemplate" required rows={4} style={{ ...input, resize:'vertical' }} placeholder="발송할 메시지를 입력하세요. {{변수명}} 형식으로 동적 값 삽입 가능" defaultValue="안녕하세요! 자동화 알림입니다. {{doc_link}}" />
          <p style={{ fontSize:12, color:'#9ca3af', marginTop:4 }}>변수: {'{{doc_link}}'}, {'{{date}}'}, {'{{time}}'}</p>
        </div>
      </div>

      <button type="submit" disabled={isPending}
        style={{ width:'100%', padding:'14px', background:isPending?'#93c5fd':'#2563eb', color:'white', border:'none', borderRadius:'10px', fontSize:'15px', fontWeight:700, cursor:isPending?'not-allowed':'pointer' }}>
        {isPending ? '등록 중...' : '자동화 등록하기'}
      </button>
    </form>
  );
}
