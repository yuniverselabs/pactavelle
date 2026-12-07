export function Notice({children,tone='neutral'}:{children:React.ReactNode;tone?:'neutral'|'warn'}) { return <div className={`notice notice-${tone}`} role="status">{children}</div>; }
