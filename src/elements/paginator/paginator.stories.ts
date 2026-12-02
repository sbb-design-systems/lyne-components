import type { Args, ArgTypes, Decorator, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import { SbbPaginatorElement } from './paginator/paginator.component.ts';
import readme from './readme.md?raw';

import '../paginator.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [SbbPaginatorElement.events.page],
    },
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
  title: 'elements/Paginator',
});

const length: InputType = {
  control: {
    type: 'number',
  },
};

const pageSize: InputType = {
  control: {
    type: 'number',
  },
};

const pageIndex: InputType = {
  control: {
    type: 'number',
  },
};

const pageSizeOptionsValues = [[], [10, 20, 50, 100], [10, 50, 100, 500]];
const pageSizeOptions: InputType = {
  options: Object.keys(pageSizeOptionsValues),
  mapping: pageSizeOptionsValues,
  control: {
    type: 'select',
    labels: {
      0: 'none',
      1: '10, 20, 50, 100',
      2: '10, 50, 100, 500',
    },
  },
};

const pagerPosition: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['start', 'end'],
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm'] satisfies SbbPaginatorElement['size'][],
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const accessibilityPageLabel: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityPreviousPageLabel: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityNextPageLabel: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityItemsPerPageLabel: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = {
  length,
  'page-size': pageSize,
  'page-index': pageIndex,
  pageSizeOptions,
  'pager-position': pagerPosition,
  size,
  negative,
  disabled,
  'accessibility-page-label': accessibilityPageLabel,
  'accessibility-previous-page-label': accessibilityPreviousPageLabel,
  'accessibility-next-page-label': accessibilityNextPageLabel,
  'accessibility-items-per-page-label': accessibilityItemsPerPageLabel,
};

const defaultArgs: Args = {
  length: 100,
  'page-size': 10,
  'page-index': 0,
  pageSizeOptions: pageSizeOptions.options![0],
  'pager-position': pagerPosition.options![0],
  size: undefined,
  negative: false,
  disabled: false,
};

const Template = ({ pageSizeOptions, ...args }: Args): TemplateResult => {
  return html` <sbb-paginator
    aria-label="Select page"
    .pageSizeOptions=${pageSizeOptions}
    ${sbbSpread(args)}
  ></sbb-paginator>`;
};

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const WithPageSizeOptions = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, length: 1000, pageSizeOptions: pageSizeOptions.options![1] },
});

export const Disabled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    length: 1000,
    disabled: true,
    pageSizeOptions: pageSizeOptions.options![1],
  },
});

export const Negative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    length: 1000,
    negative: true,
    pageSizeOptions: pageSizeOptions.options![1],
  },
});

export const SizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![0],
  },
});

export const SizeM = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    size: size.options![1],
  },
});

export const PagerPositionEnd = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    length: 1000,
    pageSizeOptions: pageSizeOptions.options![1],
    'pager-position': 'end',
  },
});

// sbb-compact-paginator

const CompactTemplate = ({ ...args }: Args): TemplateResult => {
  return html` <sbb-compact-paginator
    aria-label="Select page"
    ${sbbSpread(args)}
  ></sbb-compact-paginator>`;
};

export const CompactDefault = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const CompactNegative = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const CompactDisabled = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const CompactDisabledNegative = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true, disabled: true },
});

export const CompactSizeS = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const CompactSizeM = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const CompactPagerPositionEnd = meta.story({
  render: CompactTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'pager-position': 'end' },
});
