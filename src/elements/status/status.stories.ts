import type { Args, ArgTypes } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import readme from './readme.md?raw';

import '../title.ts';
import '../status.ts';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Status',
});

const type: InputType = {
  control: {
    type: 'select',
  },
  options: [
    'info',
    'success',
    'warning',
    'error',
    'pending',
    'incomplete',
    'not-started',
    'in-progress',
  ],
};

const title: InputType = {
  control: {
    type: 'text',
  },
};

const text: InputType = {
  control: {
    type: 'text',
  },
};

const iconName: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = {
  type,
  title,
  text,
  'icon-name': iconName,
};

const defaultArgs: Args = {
  type: type.options![0],
  title: '',
  text: 'Status info text',
  'icon-name': undefined,
};

const Template = ({ text, title, ...args }: Args): TemplateResult => html`
  <sbb-status ${sbbSpread(args)}>
    ${title ? html`<sbb-title level="3">${title}</sbb-title>` : nothing} ${text}
  </sbb-status>
`;

const TemplateIconSlot = ({ text, 'icon-name': iconName, ...args }: Args): TemplateResult => html`
  <sbb-status ${sbbSpread(args)}>
    <sbb-icon name=${iconName} slot="icon"></sbb-icon>
    ${text}
  </sbb-status>
`;

export const info = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const success = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![1] },
});

export const warning = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![2] },
});

export const error = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![3] },
});

export const pending = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![4] },
});

export const incomplete = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![5] },
});

export const notStarted = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![6] },
});

export const inProgress = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![7] },
});

export const infoWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, title: 'Title' },
});

export const successWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![1], title: 'Success!' },
});

export const warningWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![2], title: 'Warning!' },
});

export const errorWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![3], title: 'Error!' },
});

export const pendingWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![4], title: 'Pending...' },
});

export const incompleteWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![5], title: 'Incomplete...' },
});

export const notStartedWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![6], title: 'Not started...' },
});

export const inProgressWithTitle = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: type.options![7], title: 'In progress...' },
});

export const successWithCustomIcon = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    type: 'success',
    'icon-name': 'pen-small',
    title: 'Success!',
  },
});

export const successWithCustomIconSlotted = meta.story({
  render: TemplateIconSlot,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, type: 'success', 'icon-name': 'globe-small' },
});
