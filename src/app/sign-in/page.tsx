import type { Metadata } from 'next';
import { getFeatures } from '@/config/features';
import { serverEnv } from '@/lib/env';
import { Card } from '@/components/Card';
import { Notice } from '@/components/Notice';
import { GoogleSignIn } from '@/components/GoogleSignIn';
export const metadata: Metadata={title:'Owner sign in',robots:{index:false,follow:false}};
export default function SignIn(){const flags=getFeatures();const configured=Boolean(serverEnv().FIREBASE_PROJECT_ID&&process.env.NEXT_PUBLIC_FIREBASE_API_KEY&&process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN&&process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);return <main id="main-content" className="container page page-narrow"><span className="eyebrow">Owner access</span><h1>Enter the private workspace.</h1><p className="page-intro">Google verifies the configured owner identity. Pactavelle creates an HTTP-only session only after the server confirms that owner email.</p><Card style={{marginTop:'2rem'}}>{flags.GOOGLE_AUTH_ENABLED&&configured?<GoogleSignIn />:<Notice tone="warn">Google sign-in is unavailable until Firebase and the owner email are configured.</Notice>}</Card></main>}
