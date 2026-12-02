import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import { SbbAlertElement, SbbAlertGroupElement } from '../alert.ts';

import readme from './readme.md?raw';

import '../link.ts';
import '../title.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbAlertGroupElement.events.empty,
        SbbAlertElement.events.beforeopen,
        SbbAlertElement.events.open,
        SbbAlertElement.events.beforeclose,
        SbbAlertElement.events.close,
      ],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Alert',
});

// Group

const Template = (args: Args): TemplateResult => html`
  <sbb-alert-group ${sbbSpread(args)}>
    <sbb-alert size="l">
      <sbb-title level="3">Interruption between Genève and Lausanne</sbb-title>
      The rail traffic between Allaman and Morges is interrupted. All trains are cancelled.
      <sbb-link href="https://www.sbb.ch">Find out more</sbb-link>
    </sbb-alert>
    <sbb-alert>
      <sbb-title level="3">Interruption between Berne and Olten</sbb-title>
      Between Berne and Olten from 03.11.2021 to 05.12.2022 each time from 22:30 to 06:00 o'clock
      construction work will take place. You have to expect changed travel times and changed
      connections. <sbb-link href="https://www.sbb.ch">Find out more</sbb-link>
    </sbb-alert>
  </sbb-alert-group>
`;

const accessibilityTitle: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityTitleLevel: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['1', '2', '3', '4', '5', '6'] as SbbAlertGroupElement['accessibilityTitleLevel'][],
};

const role: InputType = {
  control: {
    type: 'text',
  },
};

const ariaLive: InputType = {
  control: {
    type: 'select',
  },
  options: ['off', 'polite', 'assertive'],
};

const groupArgTypes: ArgTypes = {
  'accessibility-title': accessibilityTitle,
  'accessibility-title-level': accessibilityTitleLevel,
  role,
  'aria-live': ariaLive,
};

const groupArgs: Args = {
  'accessibility-title': 'Disruptions',
  'accessibility-title-level': accessibilityTitleLevel.options![1],
  role: 'status',
  'aria-live': undefined,
};

export const multipleAlerts = meta.story({
  render: Template,
  argTypes: groupArgTypes,
  args: { ...groupArgs },
});

// Alert

const Default = ({
  title,
  'content-slot-text': contentSlotText,
  ...args
}: Args): TemplateResult => html`
  <sbb-alert ${sbbSpread(args)}>
    <sbb-title level="3">${title}</sbb-title>
    ${contentSlotText}
  </sbb-alert>
`;

const WithLink = ({
  title,
  'content-slot-text': contentSlotText,
  ...args
}: Args): TemplateResult => html`
  <sbb-alert ${sbbSpread(args)}>
    <sbb-title level="3">${title}</sbb-title>
    ${contentSlotText} <sbb-link href="https://www.sbb.ch">Find out more</sbb-link>
  </sbb-alert>
`;

const DefaultWithOtherContent = (args: Args): TemplateResult => {
  return html`
    <div>
      ${WithLink(args)}
      <p>Other Content on the page.</p>
    </div>
  `;
};

const CustomSlots = ({
  title,
  'content-slot-text': contentSlotText,
  ...args
}: Args): TemplateResult => html`
  <sbb-alert ${sbbSpread(args)}>
    <sbb-icon name="disruption" slot="icon"></sbb-icon>
    <sbb-title level="3">${title}</sbb-title>
    ${contentSlotText}
  </sbb-alert>
`;

const title: InputType = {
  control: {
    type: 'text',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm', 'l'] satisfies SbbAlertElement['size'][],
};

const readonly: InputType = {
  control: {
    type: 'boolean',
  },
};

const iconName: InputType = {
  control: {
    type: 'text',
  },
};

const contentSlotText: InputType = {
  control: {
    type: 'text',
  },
};

const animation: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['all', 'open', 'close', 'none'] satisfies SbbAlertElement['animation'][],
};

const defaultArgTypes: ArgTypes = {
  title,
  size,
  readonly,
  'icon-name': iconName,
  'content-slot-text': contentSlotText,
  animation: animation,
};

const defaultArgs: Args = {
  title: 'Interruption between Berne and Olten',
  size: undefined,
  readonly: false,
  'icon-name': 'info',
  'content-slot-text':
    "Between Berne and Olten from 03.11.2021 to 05.12.2022 each time from 22:30 to 06:00 o'clock construction work will take place. You have to expect changed travel times and changed connections.",
  animation: animation.options![0],
};

export const defaultAlert = meta.story({
  render: DefaultWithOtherContent,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const sizeS = meta.story({
  render: WithLink,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const sizeM = meta.story({
  render: WithLink,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const sizeL = meta.story({
  render: WithLink,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![2] },
});

export const withoutCloseButton = meta.story({
  render: WithLink,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, readonly: true },
});

export const withoutLink = meta.story({
  render: Default,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const iconAndTitleAsSlot = meta.story({
  render: CustomSlots,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, 'icon-name': undefined },
});
