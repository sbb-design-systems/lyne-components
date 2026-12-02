import type { Args, ArgTypes, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import type { SbbLinkListElement } from './link-list.component.ts';
import readme from './readme.md?raw';

import '../link.ts';
import '../link-list.ts';

const meta = preview.meta<Args>({
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.negative
        ? 'var(--sbb-background-color-2-negative)'
        : 'var(--sbb-background-color-2)',
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Link List',
});

const links = ['Refunds', 'Lost property office', 'Complaints', 'Praise', 'Report property damage'];

const LinkTemplate = (args: Args): TemplateResult => html`
  <sbb-block-link
    href="https://www.sbb.ch/de/hilfe-und-kontakt/erstattung-entschaedigung/rueckerstattung-von-billetten.html"
  >
    ${args.linkTitle}
  </sbb-block-link>
`;

// SlottedTitle
const TemplateSlottedTitle = ({
  'title-content': titleContent,
  ...args
}: Args): TemplateResult => html`
  <sbb-link-list ${sbbSpread(args)}>
    <span slot="title">${titleContent}</span>
    ${links.map((linkTitle) => html` ${LinkTemplate({ linkTitle })} `)}
  </sbb-link-list>
`;

// TitleAsProperty
const Template = (args: Args): TemplateResult => html`
  <sbb-link-list ${sbbSpread(args)}>
    ${links.map((linkTitle) => html` ${LinkTemplate({ linkTitle })} `)}
  </sbb-link-list>
`;

const orientation: InputType = {
  control: {
    type: 'select',
  },
  options: ['vertical', 'horizontal'] satisfies SbbLinkListElement['orientation'][],
};

const horizontalFrom: InputType = {
  control: {
    type: 'select',
  },
  options: ['zero', 'small', 'large', 'ultra'] satisfies SbbLinkListElement['horizontalFrom'][],
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
  options: [true, false],
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xs', 's', 'm'] satisfies SbbLinkListElement['size'][],
};

const titleContent: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'List Title',
  },
};

const titleLevel: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['2', '3', '4', '5', '6'] satisfies SbbLinkListElement['titleLevel'][],
  table: {
    category: 'List Title',
  },
};

const defaultArgTypes: ArgTypes = {
  orientation,
  'horizontal-from': horizontalFrom,
  size,
  negative,
  'title-level': titleLevel,
  'title-content': titleContent,
};

const defaultArgs: Args = {
  orientation: orientation.options![0],
  'horizontal-from': undefined,
  size: undefined,
  negative: false,
  'title-level': titleLevel.options![0],
  'title-content': 'Help & Contact',
};

export const LinkListDefault = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});

export const LinkListXS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![0],
  },
});
export const LinkListS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![1],
  },
});

export const LinkListM = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![2],
  },
});

export const LinkListNoTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'title-content': undefined,
  },
});

export const LinkListNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    negative: true,
  },
});

export const LinkListHorizontalFrom = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    'horizontal-from': 'large',
  },
});

export const LinkListWithSlottedTitle = meta.story({
  render: TemplateSlottedTitle,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});
