import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import { SbbPopoverElement } from './popover/popover.component.ts';
import readme from './readme.md?raw';

import '../link.ts';
import '../title.ts';
import '../button.ts';
import '../popover.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbPopoverElement.events.beforeopen,
        SbbPopoverElement.events.open,
        SbbPopoverElement.events.close,
        SbbPopoverElement.events.beforeclose,
      ],
    },
    docs: {
      // Setting the iFrame height ensures that the story has enough space when used in the docs section.
      story: { inline: false, iframeHeight: '250px' },
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Popover',
});

const hoverTrigger: InputType = {
  control: {
    type: 'boolean',
  },
};

const hideCloseButton: InputType = {
  control: { type: 'boolean' },
};

const openDelay: InputType = {
  control: {
    type: 'number',
  },
};

const closeDelay: InputType = {
  control: {
    type: 'number',
  },
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const defaultArgTypes: ArgTypes = {
  'hover-trigger': hoverTrigger,
  hideCloseButton,
  'open-delay': openDelay,
  'close-delay': closeDelay,
  negative,
};

const defaultArgs: Args = {
  'hover-trigger': false,
  hideCloseButton: false,
  negative: false,
  'open-delay': undefined,
  'close-delay': undefined,
};

const popoverTrigger = (position: Record<string, string>): TemplateResult => html`
  <sbb-mini-button
    icon-name="circle-information-small"
    style=${styleMap({
      'margin-inline': '2rem',
      position: 'absolute',
      ...position,
    })}
    id="popover-trigger"
  ></sbb-mini-button>
`;

const popover = ({
  hideCloseButton,
  'hover-trigger': hoverTrigger,
  ...args
}: Args): TemplateResult => html`
  <sbb-popover trigger="popover-trigger" ?hover-trigger=${hoverTrigger} ${sbbSpread(args)}>
    ${
      hideCloseButton || hoverTrigger
        ? ''
        : html`<sbb-popover-close-button></sbb-popover-close-button>`
    }
    <sbb-title level="2" visual-level="6" style="margin-block-start: 0" ?negative=${args.negative}>
      Title.
    </sbb-title>
    <p style="margin: 0" class="sbb-text-s">
      Some content.
      <sbb-block-link
        size="s"
        icon-name="chevron-small-right-small"
        icon-placement="end"
        href="https://www.sbb.ch"
        ?negative=${args.negative}
        sbb-popover-close
      >
        Learn More
      </sbb-block-link>
    </p>
  </sbb-popover>
`;

const simplePopover = (args: Args): TemplateResult => html`
  <sbb-popover trigger="popover-trigger" ${sbbSpread(args)}>
    <sbb-title level="2" visual-level="6" style="margin-block-start: 0">
      Simple popover without any interactive content but a list.
    </sbb-title>
    <ul aria-label="Colors">
      <li>Red</li>
      <li>Green</li>
      <li>Blue</li>
    </ul>
  </sbb-popover>
`;

const StartBelowTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-start': '2rem' })} ${popover(args)}
`;

const CenterBelowTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-start': 'calc(50% - 44px)' })} ${popover(args)}
`;

const EndBelowTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-end': '2rem' })} ${popover(args)}
`;

const StartAboveTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-block-end': '2rem' })} ${popover(args)}
`;

const CenterAboveTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-start': 'calc(50% - 44px)', 'inset-block-end': '2rem' })}
  ${popover(args)}
`;

const EndAboveTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-end': '2rem', 'inset-block-end': '2rem' })} ${popover(args)}
`;

const LongContentTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-start': '2rem' })}
  <sbb-popover trigger="popover-trigger" ${sbbSpread(args)}>
    <sbb-popover-close-button></sbb-popover-close-button>
    <sbb-title level="2" visual-level="6" style="margin-block-start: 0" ?negative=${args.negative}>
      Popover with long content.
    </sbb-title>
    <p style="margin: 0;" class="sbb-text-s">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
      labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
      laboris nisi ut aliquip ex ea commodo consequat.
    </p>
  </sbb-popover>
`;

const HoverTriggerTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-start': '2rem' })} ${popover(args)}
`;

const WithStaticContentTemplate = (args: Args): TemplateResult => html`
  ${popoverTrigger({ 'inset-inline-start': '2rem' })} ${simplePopover(args)}
`;

export const StartBelow = meta.story({
  render: StartBelowTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const CenterBelow = meta.story({
  render: CenterBelowTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const EndBelow = meta.story({
  render: EndBelowTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const StartAbove = meta.story({
  render: StartAboveTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const CenterAbove = meta.story({
  render: CenterAboveTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const EndAbove = meta.story({
  render: EndAboveTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Negative = meta.story({
  render: LongContentTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const LongContent = meta.story({
  render: LongContentTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const HoverTrigger = meta.story({
  render: HoverTriggerTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'hover-trigger': true,
    'open-delay': 0,
    'close-delay': 0,
  },
});

export const WithStaticContent = meta.story({
  render: WithStaticContentTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    hideCloseButton: true,
  },
});

export const WithStaticContentHover = meta.story({
  render: WithStaticContentTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'hover-trigger': true,
    'open-delay': 0,
    'close-delay': 0,
  },
});
