import Link from 'next/link';
import { product } from '@/config/product';
import styles from './SiteFooter.module.scss';
export function SiteFooter() { return <footer className={styles.footer}><div className="container"><div><strong>{product.name}</strong><p>{product.shortStatement}</p><small>Private prototype · Synthetic providers · No real payments</small></div><nav aria-label="Footer navigation"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/acceptable-use">Acceptable use</Link><Link href="/llms.txt">llms.txt</Link></nav></div></footer>; }
