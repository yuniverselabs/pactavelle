export function StatusBadge({children, tone='good'}:{children:React.ReactNode;tone?:'good'|'neutral'|'warn'}) { return <span className={`badge badge-${tone}`}><i />{children}</span>; }
