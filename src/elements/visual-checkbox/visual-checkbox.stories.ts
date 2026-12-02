import type { Args, ArgTypes, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';
import type { SbbVisualCheckboxElement } from './visual-checkbox.component.ts';

import '../visual-checkbox.ts';

const meta = preview.meta<Args>({
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.negative
        ? 'var(--sbb-background-color-1-negative)'
        : 'var(--sbb-background-color-1)',
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'internals/Visual Checkbox',
});

const checked: InputType = {
  control: {
    type: 'boolean',
  },
};

const indeterminate: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['m', 's', 'xs'] satisfies SbbVisualCheckboxElement['size'][],
};

const defaultArgTypes: ArgTypes = {
  checked,
  indeterminate,
  disabled,
  negative,
  size,
};

const defaultArgs: Args = {
  checked: false,
  indeterminate: false,
  disabled: false,
  negative: false,
  size: undefined,
};

const Template = (args: Args): TemplateResult =>
  html`<sbb-visual-checkbox ${sbbSpread(args)}></sbb-visual-checkbox>`;

export const Basic = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const BasicNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const Checked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, checked: true },
});

export const CheckedNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, checked: true, negative: true },
});

export const Indeterminate = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, indeterminate: true },
});

export const IndeterminateNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, indeterminate: true, negative: true },
});

export const Disabled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const DisabledNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true, negative: true },
});

export const DisabledChecked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true, checked: true },
});

export const DisabledCheckedNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true, checked: true, negative: true },
});

export const DisabledIndeterminate = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, indeterminate: true, disabled: true },
});

export const DisabledIndeterminateNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, indeterminate: true, disabled: true, negative: true },
});

export const SizeXS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![2] },
});

export const SizeXSChecked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![2], checked: true },
});

export const SizeXSIndeterminate = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![2], indeterminate: true },
});

export const SizeXSNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![2], negative: true },
});
