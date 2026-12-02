import type { Args, ArgTypes } from '@storybook/web-components';
import type { Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';
import { SbbTooltipElement } from './tooltip.component.ts';

import '../tooltip.ts';
import '../button.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbTooltipElement.events.beforeopen,
        SbbTooltipElement.events.open,
        SbbTooltipElement.events.beforeclose,
        SbbTooltipElement.events.close,
      ],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Tooltip',
});

const position: InputType = {
  control: {
    type: 'select',
  },
  options: [
    'block-end',
    'block-start',
    'inline-start',
    'inline-end',
    'bottom',
    'top',
    'left',
    'right',
  ],
};

const tooltipMessage: InputType = {
  control: {
    type: 'text',
  },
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

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const attributeUsageArgTypes: ArgTypes = {
  'sbb-tooltip': tooltipMessage,
  'sbb-tooltip-open-delay': openDelay,
  'sbb-tooltip-close-delay': closeDelay,
  'sbb-tooltip-disabled': disabled,
};

const defaultArgTypes: ArgTypes = {
  position,
  tooltipMessage,
  'open-delay': openDelay,
  'close-delay': closeDelay,
  disabled,
};

const attributeUsageArgs: Args = {
  'sbb-tooltip': "I'm a tooltip from the [sbb-tooltip] attribute",
  'sbb-tooltip-open-delay': 250,
  'sbb-tooltip-close-delay': 250,
  'sbb-tooltip-disabled': false,
};

const defaultArgs: Args = {
  position: position.options![0],
  tooltipMessage: 'I am a tooltip',
  'open-delay': undefined,
  'close-delay': undefined,
  disabled: false,
};

const trigger = (): TemplateResult => html`
  <sbb-button id="tooltip-trigger" style="margin-block-start: 10rem; margin-inline-start: 10rem;">
    Button
  </sbb-button>
`;

const Template = ({ position, tooltipMessage, ...args }: Args): TemplateResult => html`
  ${trigger()}
  <sbb-tooltip
    trigger="tooltip-trigger"
    style=${styleMap({ '--sbb-overlay-position-area': `${position}` })}
    ${sbbSpread(args)}
  >
    ${tooltipMessage}
  </sbb-tooltip>
`;

const AttributeTemplate = (args: Args): TemplateResult => html`
  <sbb-button ${sbbSpread(args)}>Button</sbb-button>
`;

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const AttributeUsage = meta.story({
  render: AttributeTemplate,
  argTypes: attributeUsageArgTypes,
  args: { ...attributeUsageArgs },
});

export const LongContent = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    tooltipMessage: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer enim elit, ultricies in tincidunt quis, mattis eu quam.`,
  },
});

export const Below = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, position: 'block-end' },
});

export const Above = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, position: 'block-start' },
});

export const OnTheLeft = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, position: 'inline-start' },
});

export const OnTheRight = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, position: 'inline-end' },
});
