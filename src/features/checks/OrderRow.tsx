import type { ReactElement } from 'react';
import { Button } from '@/ui';
import type { CheckText } from './check-text';
import { formatTemplate } from './format-template';
import { MoveIcon } from './MoveIcon';
import styles from './checks.module.css';

export interface OrderRowProps {
  readonly label: string;
  readonly index: number;
  readonly last: number;
  readonly settled: boolean;
  readonly dragging: boolean;
  readonly text: CheckText;
  readonly onMove: (to: number) => void;
  readonly onDragStart: () => void;
  readonly onDragEnd: () => void;
  readonly onDropHere: () => void;
}

export function OrderRow(props: OrderRowProps): ReactElement {
  const { label, index, last, settled, text, onMove } = props;
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- dragging is a pointer shortcut; the move buttons are the keyboard path
    <li
      className={styles.orderItem}
      draggable={!settled}
      data-dragging={props.dragging ? 'true' : undefined}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        props.onDragStart();
      }}
      onDragEnd={props.onDragEnd}
      onDragOver={(event) => {
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        props.onDropHere();
      }}
    >
      <span className={styles.orderPosition}>{index + 1}</span>
      <span className={styles.orderLabel}>{label}</span>
      {settled ? null : (
        <span className={styles.orderMoves}>
          <Button
            aria-label={formatTemplate(text.moveUp, { item: label })}
            aria-disabled={index === 0}
            onClick={() => {
              onMove(index - 1);
            }}
          >
            <MoveIcon direction="up" />
          </Button>
          <Button
            aria-label={formatTemplate(text.moveDown, { item: label })}
            aria-disabled={index === last}
            onClick={() => {
              onMove(index + 1);
            }}
          >
            <MoveIcon direction="down" />
          </Button>
        </span>
      )}
    </li>
  );
}
