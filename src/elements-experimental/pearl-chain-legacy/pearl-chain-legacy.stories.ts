import type { Args, ArgTypes } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import {
  cancelledLeg,
  futureLeg,
  longFutureLeg,
  pastLeg,
  progressLeg,
  redirectedOnArrivalLeg,
  redirectedOnDepartureLeg,
} from './pearl-chain-legacy.sample-data.private.ts';
import readme from './readme.md?raw';

import '../pearl-chain-legacy.ts';

const meta = preview.meta<Args>({
  decorators: [(story) => html`<div style="max-width: 80%;">${story()}</div>`],
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'experimental/Pearl Chain Legacy',
});

const disableAnimation: InputType = {
  control: {
    type: 'boolean',
  },
};

const now: InputType = {
  control: {
    type: 'date',
  },
};

const defaultArgTypes: ArgTypes = {
  'disable-animation': disableAnimation,
  now,
};

const defaultArgs: Args = {
  'disable-animation': false,
  now: new Date('2022-12-01T12:11:00').valueOf(),
};

const Template = ({ legs, now, ...args }: Args): TemplateResult => {
  return html`<sbb-pearl-chain-legacy
    .legs=${legs}
    ${sbbSpread(args)}
    .now=${now ? new Date(now) : null}
  ></sbb-pearl-chain-legacy>`;
};

export const NoStops = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [futureLeg],
  },
});

export const ManyStops = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [futureLeg, longFutureLeg, futureLeg, futureLeg],
  },
});

export const Cancelled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [cancelledLeg],
  },
});

export const CancelledManyStops = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [futureLeg, cancelledLeg, futureLeg, cancelledLeg],
  },
});

export const withPosition = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [progressLeg],
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const Past = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [pastLeg, pastLeg],
    now: new Date('2023-11-01T12:11:00').valueOf(),
  },
});

export const DepartureStopSkipped = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [pastLeg, progressLeg, longFutureLeg, redirectedOnDepartureLeg, futureLeg],
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const ArrivalStopSkipped = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [pastLeg, progressLeg, longFutureLeg, redirectedOnArrivalLeg, futureLeg],
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const FirstStopSkipped = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [redirectedOnDepartureLeg, futureLeg, longFutureLeg],
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const LastStopSkipped = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [futureLeg, longFutureLeg, redirectedOnArrivalLeg],
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const Mixed = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    legs: [pastLeg, progressLeg, longFutureLeg, cancelledLeg, futureLeg],
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});
