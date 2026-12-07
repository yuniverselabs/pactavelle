'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
export function GoogleSignIn() {
  const router=useRouter();
  const [accepted,setAccepted]=useState(false); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  const signIn=async()=>{if(!accepted)return;setBusy(true);setError('');try{const config={apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY,authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID};if(!config.apiKey||!config.authDomain||!config.projectId)throw new Error('Authentication is not configured.');const app=getApps()[0]??initializeApp(config);const result=await signInWithPopup(getAuth(app),new GoogleAuthProvider());const idToken=await result.user.getIdToken();const response=await fetch('/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken,acceptTerms:true})});if(!response.ok){const body=await response.json() as {error?:string};throw new Error(body.error??'Sign-in was denied.');}router.push('/account');router.refresh();}catch(issue){setError(issue instanceof Error?issue.message:'Sign-in could not be completed.');setBusy(false);}};
  return <div className="stack"><label style={{display:'flex',gap:'.65rem',alignItems:'start'}}><input type="checkbox" checked={accepted} onChange={event=>setAccepted(event.target.checked)} /><span>I accept the <a href="/terms">Terms of Use</a> and acknowledge the <a href="/privacy">Privacy Notice</a>.</span></label><button className="button button-solid" type="button" disabled={!accepted||busy} onClick={signIn}>{busy?'Opening Google…':'Continue with Google'}</button>{error&&<div className="notice notice-warn" role="alert">{error}</div>}<small>Public registration is closed. Only the configured owner email can create a session.</small></div>;
}
