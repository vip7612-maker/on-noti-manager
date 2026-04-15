import { NextRequest, NextResponse } from 'next/server';
import { applyFeedback, getAutomation } from '@/lib/store';
import { FeedbackAction } from '@/lib/types';

const VALID_ACTIONS: FeedbackAction[] = ['continue', 'skip_once', 'pause', 'stop'];

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const action = body?.action as FeedbackAction;

  if (!VALID_ACTIONS.includes(action)) {
    return NextResponse.json({ error: `유효하지 않은 action. 가능: ${VALID_ACTIONS.join(', ')}` }, { status: 400 });
  }
  const automation = getAutomation(id);
  if (!automation) return NextResponse.json({ error: '자동화를 찾을 수 없습니다.' }, { status: 404 });

  const updated = applyFeedback(id, action);
  return NextResponse.json({ ok: true, automation: updated });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action') as FeedbackAction;

  if (!VALID_ACTIONS.includes(action)) {
    return NextResponse.json({ error: `유효하지 않은 action. 가능: ${VALID_ACTIONS.join(', ')}` }, { status: 400 });
  }
  const automation = getAutomation(id);
  if (!automation) return NextResponse.json({ error: '자동화를 찾을 수 없습니다.' }, { status: 404 });

  applyFeedback(id, action);

  const actionLabels: Record<FeedbackAction, string> = {
    continue: '계속 받기', skip_once: '1회 건너뛰기', pause: '일시 정지', stop: '종료',
  };

  return new Response(
    `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ON 알림 매니저</title><style>body{font-family:-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f5f5f5}.card{background:white;border-radius:12px;padding:40px;text-align:center;box-shadow:0 2px 12px rgba(0,0,0,.1);max-width:400px}.icon{font-size:48px;margin-bottom:16px}h1{font-size:20px;margin-bottom:8px;color:#111}p{color:#666;font-size:14px;margin-bottom:24px}a{display:inline-block;padding:10px 24px;background:#2563eb;color:white;border-radius:8px;text-decoration:none;font-size:14px}</style></head><body><div class="card"><div class="icon">✅</div><h1>피드백이 처리되었습니다</h1><p><strong>${automation.name}</strong>에 대해<br><strong>"${actionLabels[action]}"</strong> 응답이 반영되었습니다.</p><a href="/automations/${id}">자동화 상세 보기</a></div></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
