import Link from 'next/link'; import type { ReactNode } from 'react';
export function Button({children,href,variant='solid',type='button'}:{children:ReactNode;href?:string;variant?:'solid'|'quiet';type?:'button'|'submit'}) { const cls=`button button-${variant}`; return href ? <Link className={cls} href={href}>{children}</Link> : <button className={cls} type={type}>{children}</button>; }
