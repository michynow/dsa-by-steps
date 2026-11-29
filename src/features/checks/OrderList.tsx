import { useState } from 'react';
import type { ReactElement } from 'react';
import type { ElementId } from '@/domain';
import type { CheckText } from './check-text';
import { formatTemplate } from './format-template';
import type { OrderItem } from './order-items';
import { OrderRow } from './OrderRow';
import type { CheckSession } from './use-check-session';
import styles from './checks.module.css';

export interface OrderListProps {
  readonly session: CheckSession;
  readonly items: readonly OrderItem[];
  readonly labelledBy: string;
  readonly text: CheckText;
}

export function OrderList({ session, items, labelledBy, text }: OrderListProps): ReactElement {
  const [dragged, setDragged] = useState<ElementId | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const labels = new Map(items.map((item) => [item.id, item.label]));
  const labelOf = (id: ElementId): string => labels.get(id) ?? id;
  const last = session.sequence.length - 1;
  const moveTo = (id: ElementId, to: number): void => {
    if (session.settled || to < 0 || to > last) return;
    session.move(id, to);
    setAnnouncement(formatTemplate(text.moved, { item: labelOf(id), position: String(to + 1) }));
  };

  return (
    <>
      <ol className={styles.order} aria-labelledby={labelledBy}>
        {session.sequence.map((id, index) => (
          <OrderRow
            key={id}
            label={labelOf(id)}
            index={index}
            last={last}
            settled={session.settled}
            dragging={dragged === id}
            text={text}
            onMove={(to) => {
              moveTo(id, to);
            }}
            onDragStart={() => {
              setDragged(id);
            }}
            onDragEnd={() => {
              setDragged(null);
            }}
            onDropHere={() => {
              if (dragged !== null) moveTo(dragged, index);
              setDragged(null);
            }}
          />
        ))}
      </ol>
      <p className={styles.orderStatus} role="status" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
