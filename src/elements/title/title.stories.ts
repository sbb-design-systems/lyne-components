import type { Args, ArgTypes, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';
import type { SbbTitleElement } from './title.component.ts';

import '../title.ts';

// we don't need to pass the args.text to the <sbb-title> tag, but Storybook wants all in it.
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
  title: 'elements/Title',
});

const Template = ({ text, ...args }: Args): TemplateResult =>
  html`<sbb-title ${sbbSpread(args)}>${text}</sbb-title>`;

const LeanTemplate = (args: Args): TemplateResult =>
  html`${Template(args)}
    <p>
      With the 'lean' theme, the title is given smaller sizes and spacings. This story simulates the
      lean mode.
    </p>`;

const level: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['1', '2', '3', '4', '5', '6'] satisfies SbbTitleElement['level'][],
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const defaultArgTypes: ArgTypes = {
  level,
  negative,
  'visual-level': level,
};

const defaultArgs: Args = {
  level: level.options![0],
  text: 'Data without insights are trivial, and insights without action are pointless',
  negative: false,
  'visual-level': undefined,
};

export const h1 = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const h1Negative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    negative: true,
  },
});

export const h2 = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, level: level.options![1] },
});

export const h3 = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, level: level.options![2] },
});

export const h4 = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, level: level.options![3] },
});

export const h5 = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, level: level.options![4] },
});

export const h6 = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, level: level.options![5] },
});

export const h6VisualLevel = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, level: level.options![0], 'visual-level': level.options![5] },
});

export const leanSize = meta.story({
  render: LeanTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
  globals: {
    theme: 'lean',
  },
});
