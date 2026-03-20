import type { ReactNode } from 'react';
import styles from '../styles/app-shell.module.css';

type Props = {
  children: ReactNode;
};

/** App shell: background, padding, min height. */
export function AppShell({ children }: Props) {
  return <div className={styles.root}>{children}</div>;
}
