import type { ReactElement } from 'react';
import type { CheckMessages } from '@/content';
import type { Scene } from '@/domain';
import type { CheckText } from './check-text';
import { ChoiceOptions } from './ChoiceOptions';
import { orderItemsOf } from './order-items';
import { OrderList } from './OrderList';
import type { CheckSession } from './use-check-session';

export interface CheckAnswerInputProps {
  readonly session: CheckSession;
  readonly messages: CheckMessages;
  readonly scene: Scene;
  readonly labelledBy: string;
  readonly text: CheckText;
  readonly onSubmit: () => void;
}

export function CheckAnswerInput(props: CheckAnswerInputProps): ReactElement {
  const { session, labelledBy, text } = props;
  if (session.check.kind === 'order') {
    return (
      <OrderList
        session={session}
        items={orderItemsOf(session.check, props.scene)}
        labelledBy={labelledBy}
        text={text}
      />
    );
  }
  return (
    <ChoiceOptions
      session={session}
      messages={props.messages}
      labelledBy={labelledBy}
      correctMark={text.correctOption}
      onSubmit={props.onSubmit}
    />
  );
}
