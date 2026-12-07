import type { ReactNode } from 'react'; import { product } from '@/config/product';
export function LegalLayout({title,children}:{title:string;children:ReactNode}) { return <main className="container legal"><span className="eyebrow">{product.name} / Legal</span><h1>{title}</h1><div>{children}</div></main>; }
