'use client'; import { useRouter } from 'next/navigation';
export function SignOut() { const router=useRouter(); return <button className="button button-quiet" onClick={async()=>{await fetch('/api/session',{method:'DELETE'});router.push('/');router.refresh();}}>Sign out</button>; }
