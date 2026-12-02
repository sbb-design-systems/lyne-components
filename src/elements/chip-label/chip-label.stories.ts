import type { Args, ArgTypes, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import type { SbbChipLabelElement } from './chip-label.component.ts';
import readme from './readme.md?raw';

import '../chip-label.ts';

const meta = preview.meta<Args>({
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.color === 'milk' || context.args.color === 'white'
        ? 'var(--sbb-background-color-4)'
        : 'var(--sbb-background-color-1)',
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Chip Label',
});

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xxxs', 'xxs', 'xs', 's'] satisfies SbbChipLabelElement['size'][],
};

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['milk', 'charcoal', 'white', 'granite'] satisfies SbbChipLabelElement['color'][],
};

const label: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = {
  color,
  size,
  label,
};

const defaultArgs: Args = {
  size: size.options![0],
  color: color.options![0],
  label: 'Label',
};

const Template = ({ label, ...args }: Args): TemplateResult => html`
  <sbb-chip-label ${sbbSpread(args)}>${label}</sbb-chip-label>
`;

const TemplateFixedWidth = ({ label, ...args }: Args): TemplateResult => html`
  <sbb-chip-label ${sbbSpread(args)} style="width: 10rem;"> ${label} </sbb-chip-label>
`;

export const XXXS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![0],
  },
});

export const XXS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![1],
  },
});

export const XS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![2],
  },
});

export const S = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![3],
  },
});

export const Charcoal = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    color: color.options![1],
  },
});

export const White = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    color: color.options![2],
  },
});

export const Granite = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    color: color.options![3],
  },
});

export const FixedWidth = meta.story({
  render: TemplateFixedWidth,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});

export const FixedWidthLongLabel = meta.story({
  render: TemplateFixedWidth,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    label: 'This is a very long label which will be cut.',
  },
});
