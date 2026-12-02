import type { Args, ArgTypes } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import '../../elements/core/styles/features/scrollbar.private.scss';

import preview from '../config/preview.ts';

const meta = preview.meta<Args>({
  tags: ['!autodocs'],
  title: 'guides/Scrollbar Stories',
});

const text: string = `Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt
  ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum.
  Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet,
  consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat,
  sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren,
  no sea takimata sanctus est Lorem ipsum dolor sit amet.`;

const Template = (args: Args): TemplateResult => {
  let scrollbarClass = 'sbb-scrollbar';
  if (args.size === 'thick') {
    scrollbarClass += '-thick';
  }
  if (args.negative) {
    scrollbarClass += '-negative';
  }
  if (args.trackVisible) {
    scrollbarClass += '-track-visible';
  }

  return html`
    <div class=${`overflow-container ${scrollbarClass}${args.negative ? ' negative' : ''}`}>
      <div class="inner-box">${text}</div>
    </div>
  `;
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['thin', 'thick'],
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const trackVisible: InputType = {
  control: {
    type: 'boolean',
  },
};

const defaultArgTypes: ArgTypes = {
  size,
  negative,
  trackVisible,
};

const defaultArgs: Args = {
  size: size.options![0],
  negative: false,
  trackVisible: false,
};

export const Thin = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const ThinTrackVisible = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, trackVisible: true },
});

export const ThinNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const ThinNegativeTrackVisible = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true, trackVisible: true },
});

export const Thick = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const ThickTrackVisible = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1], trackVisible: true },
});

export const ThickNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1], negative: true },
});

export const ThickNegativeTrackVisible = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![1],
    negative: true,
    trackVisible: true,
  },
});
