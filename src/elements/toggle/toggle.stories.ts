import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';
import type { SbbToggleElement } from './toggle/toggle.component.ts';

import '../toggle.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: ['change', 'input'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Toggle',
});

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Toggle',
  },
};

const even: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Toggle',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm'] satisfies SbbToggleElement['size'][],
  table: {
    category: 'Toggle',
  },
};

const value: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Toggle',
  },
};

const label: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Toggle Option',
  },
};

const labelTwo: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Toggle Option',
  },
};

const iconName: InputType = {
  control: {
    type: 'select',
  },
  options: ['arrow-right-small', 'app-icon-small', 'train-small', 'swisspass-small'],
  table: {
    category: 'Toggle Option',
  },
};

const ariaLabel: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Accessibility',
  },
};

const defaultArgTypes: ArgTypes = {
  disabled,
  even,
  size,
  value,
  label,
  labelTwo,
  iconName,
  'aria-label': ariaLabel,
};

const defaultArgs: Args = {
  disabled: false,
  even: false,
  size: undefined,
  value: 'Value 1',
  label: 'Bern',
  labelTwo: 'Zürich',
  iconName: undefined,
  'aria-label': 'Origin',
};

const DefaultTemplate = ({ label, labelTwo, iconName, ...args }: Args): TemplateResult => html`
  <sbb-toggle ${sbbSpread(args)}>
    <sbb-toggle-option icon-name=${iconName} value="Value 1"> ${label} </sbb-toggle-option>
    <sbb-toggle-option icon-name=${iconName && 'arrows-right-left-small'} value="Value 2">
      ${labelTwo}
    </sbb-toggle-option>
  </sbb-toggle>
`;

const SlottedIconTemplate = ({ label, labelTwo, iconName, ...args }: Args): TemplateResult => html`
  <sbb-toggle ${sbbSpread(args)}>
    <sbb-toggle-option value="Value 1">
      <sbb-icon slot="icon" name=${iconName}></sbb-icon>
      ${label}
    </sbb-toggle-option>

    <sbb-toggle-option value="Value 2">
      <sbb-icon slot="icon" name=${iconName && 'arrows-right-left-small'}></sbb-icon>
      ${labelTwo}
    </sbb-toggle-option>
  </sbb-toggle>
`;

export const Default = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: defaultArgs,
});

export const SizeS = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, size: size.options![0] },
});

export const SizeM = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, size: size.options![1] },
});

export const Disabled = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, disabled: true },
});

export const Even = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, even: true },
});

export const LabelAndIcon = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, iconName: iconName.options![0] },
});

export const LabelAndIconSlotted = meta.story({
  render: SlottedIconTemplate,
  argTypes: { ...defaultArgTypes },
  args: { ...defaultArgs, iconName: iconName.options![1] },
});

export const IconsOnly = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: {
    ...defaultArgs,
    iconName: iconName.options![0],
    label: undefined,
    labelTwo: undefined,
    'aria-label': 'Chose between one way and return ticket',
  },
});

export const DynamicWidth = meta.story({
  render: DefaultTemplate,
  argTypes: { ...defaultArgTypes },
  args: {
    ...defaultArgs,
    label: 'Zürich',
    labelTwo: 'Schwarzenbach SG, Schloss Schwarzenbach, Wilerstrasse',
    iconName: iconName.options![1],
  },
});
