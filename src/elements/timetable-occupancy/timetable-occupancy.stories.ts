import type { Args, ArgTypes, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import '../timetable-occupancy.ts';

import readme from './readme.md?raw';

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
  title: 'elements/Timetable Occupancy',
});

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const firstClassOccupancy: Args = {
  table: {
    disable: false,
  },
};

const secondClassOccupancy: Args = {
  table: {
    disable: false,
  },
};

const defaultArgTypes: ArgTypes = {
  negative,
  'first-class-occupancy': firstClassOccupancy,
  'second-class-occupancy': secondClassOccupancy,
};

const defaultArgs: Args = {
  negative: false,
};

const Template = ({ ...args }: Args): TemplateResult => html`
  <sbb-timetable-occupancy ${sbbSpread(args)}></sbb-timetable-occupancy>
`;

export const NoneNoneOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'none', 'second-class-occupancy': 'none' },
});

export const NoneLowOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'none', 'second-class-occupancy': 'low' },
});

export const NoneMediumOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'none', 'second-class-occupancy': 'medium' },
});

export const NoneHighOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'none', 'second-class-occupancy': 'high' },
});

export const LowLowOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'low', 'second-class-occupancy': 'low' },
});

export const LowMediumOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'low', 'second-class-occupancy': 'medium' },
});

export const LowHighOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'low', 'second-class-occupancy': 'high' },
});

export const MediumMediumOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'medium', 'second-class-occupancy': 'medium' },
});

export const MediumHighOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'medium', 'second-class-occupancy': 'high' },
});

export const HighHighOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'first-class-occupancy': 'high', 'second-class-occupancy': 'high' },
});

export const NoneNoneOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'none',
    'second-class-occupancy': 'none',
    negative: true,
  },
});

export const NoneLowOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'none',
    'second-class-occupancy': 'low',
    negative: true,
  },
});

export const NoneMediumOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'none',
    'second-class-occupancy': 'medium',
    negative: true,
  },
});

export const NoneHighOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'none',
    'second-class-occupancy': 'high',
    negative: true,
  },
});

export const LowLowOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'low',
    'second-class-occupancy': 'low',
    negative: true,
  },
});

export const LowMediumOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'low',
    'second-class-occupancy': 'medium',
    negative: true,
  },
});

export const LowHighOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'low',
    'second-class-occupancy': 'high',
    negative: true,
  },
});

export const MediumMediumOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'medium',
    'second-class-occupancy': 'medium',
    negative: true,
  },
});

export const MediumHighOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'medium',
    'second-class-occupancy': 'high',
    negative: true,
  },
});

export const HighHighOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'first-class-occupancy': 'high',
    'second-class-occupancy': 'high',
    negative: true,
  },
});
