import styles from './ObservatoryMetric.module.scss';
export function ObservatoryMetric({label,value,tone='neutral'}:{label:string;value:string|number;tone?:'neutral'|'good'|'warn'}){return <div className={`${styles.metric} ${styles[tone]}`}><span>{label}</span><strong>{value}</strong></div>}
