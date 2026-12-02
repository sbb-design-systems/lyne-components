import type { Args } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';

import preview from '../../docs/config/preview.ts';

import readme from './readme.md?raw';
import sampleData from './timetable-duration.sample-data.private.ts';

import '../timetable-duration.ts';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'experimental/Timetable Duration',
});

const Template = ({ config }: Args): TemplateResult => html`
  <sbb-timetable-duration config=${JSON.stringify(config)}></sbb-timetable-duration>
`;

const config: Args = {
  table: {
    disable: false,
  },
};

const defaultArgTypes = {
  config,
};

export const MinutesOnly = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    config: sampleData[0],
  },
});

export const OneHourOneMinute = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    config: sampleData[1],
  },
});

export const HoursAndMinutes = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    config: sampleData[2],
  },
});
