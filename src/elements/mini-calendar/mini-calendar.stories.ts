import type { Args, ArgTypes } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import { defaultDateAdapter } from '../core.ts';

import readme from './readme.md?raw';

import '../tooltip.ts';
import '../mini-calendar.ts';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Mini Calendar',
});

const getDayMarker = (date: Date): string => {
  return defaultDateAdapter.getDayOfWeek(date) % 6 === 0 ? 'circle' : '';
};

const getDayColor = (date: Date): string => {
  const month = date.getMonth();
  if (month < 2 || month > 6) {
    return '';
  }
  const day = date.getDate();
  if (month === 5 && day > 15 && day < 30) {
    return 'sky';
  }
  return 'charcoal';
};

const createDays = (year: number, month: number, withTooltip: boolean): TemplateResult => {
  const numDays = defaultDateAdapter.getNumDaysInMonth(new Date(year, month));
  return html`
    ${repeat(new Array(numDays), (_, index) => {
      const date = new Date(year, month, index + 1);
      const tooltipAttributes = withTooltip
        ? {
            'sbb-tooltip': defaultDateAdapter.format(date, { weekdayStyle: 'none' }),
            'sbb-tooltip-open-delay': 200,
          }
        : {};
      return html`
        <sbb-mini-calendar-day
          ${sbbSpread(tooltipAttributes)}
          date=${defaultDateAdapter.toIso8601(date)}
          color=${getDayColor(date)}
          marker=${getDayMarker(date)}
        ></sbb-mini-calendar-day>
      `;
    })}
  `;
};

const Template = ({ orientation, year, offset, withTooltip }: Args): TemplateResult => html`
  <sbb-mini-calendar orientation=${orientation}>
    ${repeat(new Array(13), (_, index) => {
      const realYear = index > 12 - 1 - offset ? year + 1 : year;
      const month = (index + offset) % 12;
      const date = `${realYear}-${String(month + 1).padStart(2, '0')}`;
      return html`
        <sbb-mini-calendar-month date=${date}>
          ${createDays(realYear, month, withTooltip)}
        </sbb-mini-calendar-month>
      `;
    })}
  </sbb-mini-calendar>
`;

const year: InputType = {
  control: {
    type: 'number',
  },
};

const offset: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: [0, 3, 6, 9],
};

const orientation: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['horizontal', 'vertical'],
};

const withTooltip: InputType = {
  control: {
    type: 'boolean',
  },
};

const defaultArgTypes: ArgTypes = {
  year,
  offset,
  orientation,
  withTooltip,
};

const defaultArgs: Args = {
  year: 2025,
  offset: offset.options![0],
  orientation: orientation.options![0],
  withTooltip: false,
};

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Vertical = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, orientation: orientation.options![1] },
});

export const Offset = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, offset: offset.options![1] },
});

export const WithTooltip = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, withTooltip: true },
});

// sbb-mini-calendar-day

const date: InputType = {
  control: {
    type: 'date',
  },
};

const marker: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: [null, 'circle', 'target', 'slash', 'cross'],
};

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: [null, 'charcoal', 'cloud', 'orange', 'red', 'sky'],
};

const dayArgTypes: ArgTypes = {
  date,
  marker,
  color,
  withTooltip,
};

const dayArgs: Args = {
  date: new Date('08-15-2025'),
  marker: marker.options![0],
  color: color.options![0],
  withTooltip: false,
};

const DayTemplate = ({ date, withTooltip, ...args }: Args): TemplateResult => {
  date = new Date(date);
  const tooltipAttributes = withTooltip
    ? {
        'sbb-tooltip': defaultDateAdapter.format(date, { weekdayStyle: 'none' }),
        'sbb-tooltip-open-delay': 200,
      }
    : {};
  return html`
    <sbb-mini-calendar-day
      date="${defaultDateAdapter.toIso8601(date)}"
      ${sbbSpread({ ...args, ...tooltipAttributes })}
    ></sbb-mini-calendar-day>
  `;
};

export const DefaultDay = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs },
});

export const Circle = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, marker: marker.options![1] },
});

export const Target = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, marker: marker.options![2] },
});

export const Slash = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, marker: marker.options![3] },
});

export const Cross = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, marker: marker.options![4] },
});

export const Charcoal = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, color: color.options![1] },
});

export const Cloud = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, color: color.options![2] },
});

export const Orange = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, color: color.options![3] },
});

export const Red = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, color: color.options![4] },
});

export const Sky = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, color: color.options![5] },
});

export const DayWithTooltip = meta.story({
  render: DayTemplate,
  argTypes: dayArgTypes,
  args: { ...dayArgs, withTooltip: true },
});
