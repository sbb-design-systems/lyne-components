import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';
import {
  a11yFootpathTrip,
  busTrip,
  cancelledTrip,
  cancelledExpectedTrip,
  defaultTrip,
  disturbanceTrip,
  extendedEnterTimeTrip,
  noticesTrip,
  partiallyCancelled,
  pastTrip,
  progressTrip,
  quayChangeTrip,
  shipTrip,
  skippedArrivalStopTrip,
  skippedDepartureStopTrip,
  skippedFirstDepartureStopTrip,
  skippedLastArrivalStopTrip,
  trainTrip,
  walkTimeTrip,
} from './timetable-row.sample-data.private.ts';

import '../timetable-row.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: ['click'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
    backgroundColor: () => 'var(--sbb-background-color-3)',
  },
  title: 'experimental/Timetable Row',
});

const cardActionLabel: InputType = {
  control: {
    type: 'text',
  },
};

const disableAnimation: InputType = {
  control: {
    type: 'boolean',
  },
};

const loadingTrip: InputType = {
  control: {
    type: 'boolean',
  },
};

const loadingPrice: InputType = {
  control: {
    type: 'boolean',
  },
};

const accessibilityExpanded: InputType = {
  control: {
    type: 'boolean',
  },
};

const a11yFootpath: InputType = {
  control: {
    type: 'boolean',
  },
};

const active: InputType = {
  control: {
    type: 'boolean',
  },
};

const now: InputType = {
  control: {
    type: 'date',
  },
};

const boarding: InputType = {
  control: {
    type: 'object',
  },
};

const price: InputType = {
  control: {
    type: 'object',
  },
  table: {
    disable: false,
  },
};

const badgeLabel: InputType = {
  control: {
    type: 'text',
  },
};

const badgeColor: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['light', 'dark'],
};

const defaultArgTypes: ArgTypes = {
  'card-action-label': cardActionLabel,
  'disable-animation': disableAnimation,
  'loading-trip': loadingTrip,
  'loading-price': loadingPrice,
  'accessibility-expanded': accessibilityExpanded,
  'a11y-footpath': a11yFootpath,
  active,
  now,
  boarding,
  price,
  'badge-label': badgeLabel,
  'badge-color': badgeColor,
};

const defaultArgs: Args = {
  'card-action-label': '',
  'disable-animation': false,
  'loading-trip': false,
  'loading-price': false,
  'accessibility-expanded': false,
  'a11y-footpath': false,
  active: false,
  now: new Date('2022-12-01T12:11:00').valueOf(),
  trip: defaultTrip,
  boarding: undefined,
  price: undefined,
  'badge-label': undefined,
  'badge-color': undefined,
};

const Template = ({ trip, price, boarding, now, ...args }: Args): TemplateResult =>
  html`<sbb-timetable-row
    .trip=${trip}
    .price=${price}
    .boarding=${boarding}
    .now=${now ? new Date(now) : null}
    ${sbbSpread(args)}
  ></sbb-timetable-row>`;

export const Basic = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});

export const Active = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    active: true,
  },
});

export const Price = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    price: { price: '39.90', text: 'ab CHF', isDiscount: false },
  },
});

export const Discount = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    price: { isDiscount: true },
  },
});

export const discountPrice = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    price: { price: '39.90', text: 'ab CHF', isDiscount: true },
  },
});

export const LoadingPrice = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'loading-price': true,
    price: { price: '39.90', text: 'ab CHF', isDiscount: true },
  },
});

export const BadgeLabel = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'badge-label': 'Neu',
  },
});

export const BadgeLabelDark = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'badge-label': 'Neu',
    'badge-color': 'dark',
  },
});

export const BadgeLabelOverridingPrice = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'badge-label': 'Neu',
    price: { price: '39.90', text: 'ab CHF', isDiscount: true },
  },
});

export const DiscountLightBadgeColor = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'badge-color': 'light',
    price: { price: '39.90', text: 'ab CHF', isDiscount: true },
  },
});

export const AriaExpanded = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'accessibility-expanded': true,
  },
});

export const LoadingTrip = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'loading-trip': true,
  },
});

export const LoadingTripPrice = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'loading-trip': true,
    'loading-price': true,
    price: { price: '39.90', text: 'ab CHF', isDiscount: true },
  },
});

export const Position = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: progressTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const PositionDisabledAnimation = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'disable-animation': true,
    trip: progressTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const Cancelled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: cancelledTrip,
  },
});

export const CancelledExpected = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: cancelledExpectedTrip,
  },
});

export const PartiallyCancelled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: partiallyCancelled,
  },
});

export const Past = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: pastTrip,
    now: new Date('2023-12-01T12:11:00').valueOf(),
  },
});

export const Disturbance = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: disturbanceTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const SkippedDepartureStop = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: skippedDepartureStopTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const SkippedArrivalStop = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: skippedArrivalStopTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const SkippedLastArrivalStop = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: skippedLastArrivalStopTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const SkippedFirstDepartureStop = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: skippedFirstDepartureStopTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const QuayChanged = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: quayChangeTrip,
    now: new Date('2022-12-05T12:11:00').valueOf(),
  },
});

export const Train = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: trainTrip,
  },
});

export const Bus = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: busTrip,
  },
});

export const Ship = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: shipTrip,
  },
});

export const WalkTime = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: walkTimeTrip,
  },
});

export const A11yFootpath = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: a11yFootpathTrip,
    'a11y-footpath': 'true',
  },
});

export const ExtendedEnterTime = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: extendedEnterTimeTrip,
  },
});

export const Notices = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    trip: noticesTrip,
    boarding: { name: 'sa-rs', text: 'boarding' },
  },
});
