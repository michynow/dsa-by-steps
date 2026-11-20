import type { ReactElement } from 'react';
import styles from './checks.module.css';

export function MoveIcon({ direction }: { readonly direction: 'up' | 'down' }): ReactElement {
  return (
    <svg className={styles.moveIcon} viewBox="0 0 12 12" aria-hidden="true">
      <path d={direction === 'up' ? 'M2 8 L6 4 L10 8' : 'M2 4 L6 8 L10 4'} />
    </svg>
  );
}
