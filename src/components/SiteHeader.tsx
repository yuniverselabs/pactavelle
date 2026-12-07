import Link from 'next/link';
import { product } from '@/config/product';
import styles from './SiteHeader.module.scss';
export function SiteHeader() {
  return <header className={styles.header}><div className="container"><Link href="/" className={styles.logo} aria-label={`${product.name} home`}><span className={styles.mark}>P</span><span>{product.logoText}</span></Link><nav aria-label="Primary navigation">{product.navigation.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}<Link className={styles.account} href="/account">Account</Link></nav></div></header>;
}
