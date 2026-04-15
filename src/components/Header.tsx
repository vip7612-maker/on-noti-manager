import { auth, signOut } from '@/auth';
import Image from 'next/image';

export default async function Header() {
  const session = await auth();
  if (!session?.user) return null;

  const { name, email, image } = session.user;

  return (
    <header style={{ borderBottom:'1px solid #e5e7eb', background:'white', padding:'0 24px' }}>
      <div style={{ maxWidth:720, margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', height:56 }}>
        <span style={{ fontSize:15, fontWeight:700, color:'#111' }}>ON 알림 매니저</span>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          {image && (
            <Image src={image} alt={name ?? ''} width={32} height={32}
              style={{ borderRadius:'50%', border:'2px solid #e5e7eb' }} />
          )}
          <div style={{ lineHeight:1.3 }}>
            <p style={{ margin:0, fontSize:13, fontWeight:600, color:'#111' }}>{name}</p>
            <p style={{ margin:0, fontSize:11, color:'#9ca3af' }}>{email}</p>
          </div>
          <form action={async () => { 'use server'; await signOut({ redirectTo: '/login' }); }}>
            <button type="submit" style={{ padding:'6px 14px', border:'1px solid #e5e7eb', borderRadius:'8px', background:'white', cursor:'pointer', fontSize:13, color:'#6b7280', fontWeight:500 }}>
              로그아웃
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
