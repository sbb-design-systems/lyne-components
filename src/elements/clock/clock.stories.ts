import type { Args, ArgTypes } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import type { SbbClockElement } from './clock.component.ts';
import readme from './readme.md?raw';

import '../clock.ts';

const meta = preview.meta<Args>({
  decorators: [(story) => html`<div style="max-width: 600px;">${story()}</div>`],
  parameters: {
    backgroundColor: () => 'var(--sbb-background-color-3)',
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Clock',
});

const hours: InputType = { control: { type: 'number', min: 0, max: 23 } };
const minutes: InputType = { control: { type: 'number', min: 0, max: 59 } };
// Note: SBB Clock doesn't have the second 59, this is awaited in still position always
const seconds: InputType = { control: { type: 'number', min: 0, max: 58 } };

const Template = ({ hours, minutes, seconds, ...args }: Args): TemplateResult => {
  const timeString: string = `${hours}:${minutes}:${seconds}` satisfies SbbClockElement['now'];
  const hasCustomTime = hours !== undefined && minutes !== undefined && seconds !== undefined;
  return html`<sbb-clock
    now=${hasCustomTime ? timeString : nothing}
    ${sbbSpread(args)}
  ></sbb-clock>`;
};

const defaultArgTypes: ArgTypes = {
  hours,
  minutes,
  seconds,
};

const defaultArgs: Args = {
  hours: undefined,
  minutes: undefined,
  seconds: undefined,
};

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Paused = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, hours: 9, minutes: 10, seconds: 30 },
});
