import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType, StoryContext } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';
import '../timetable-occupancy-icon.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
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
  title: 'elements/Timetable Occupancy Icon',
});

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const occupancy: InputType = {
  control: {
    type: 'select',
  },
  options: ['high', 'medium', 'low', 'none'],
};

const defaultArgTypes: ArgTypes = {
  negative,
  occupancy,
};

const defaultArgs: Args = {
  negative: false,
  occupancy: occupancy.options![0],
};

const Template = (args: Args): TemplateResult => html`
  <sbb-timetable-occupancy-icon ${sbbSpread(args)}></sbb-timetable-occupancy-icon>
`;

export const HighOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const MediumOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, occupancy: occupancy.options![1] },
});

export const LowOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, occupancy: occupancy.options![2] },
});

export const NoneOccupancy = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, occupancy: occupancy.options![3] },
});

export const HighOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const MediumOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true, occupancy: occupancy.options![1] },
});

export const LowOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true, occupancy: occupancy.options![2] },
});

export const NoneOccupancyNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true, occupancy: occupancy.options![3] },
});
