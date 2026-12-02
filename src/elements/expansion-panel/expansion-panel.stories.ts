import type { Args, ArgTypes, Decorator, StoryContext } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import { SbbExpansionPanelElement, SbbExpansionPanelHeaderElement } from '../expansion-panel.ts';

import readme from './readme.md?raw';

import '../icon.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.color === 'white' && context.args.borderless
        ? 'var(--sbb-background-color-4)'
        : 'var(--sbb-background-color-1)',
    actions: {
      handles: [
        SbbExpansionPanelElement.events.beforeopen,
        SbbExpansionPanelElement.events.open,
        SbbExpansionPanelElement.events.beforeclose,
        SbbExpansionPanelElement.events.close,
        SbbExpansionPanelHeaderElement.events.toggleexpanded,
      ],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Expansion Panel',
});

const longText = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer enim elit, ultricies in tincidunt
quis, mattis eu quam. Nulla sit amet lorem fermentum, molestie nunc ut, hendrerit risus. Vestibulum rutrum elit et
lacus sollicitudin, quis malesuada lorem vehicula. Suspendisse at augue quis tellus vulputate tempor. Vivamus urna
velit, varius nec est ac, mollis efficitur lorem. Quisque non nisl eget massa interdum tempus. Praesent vel feugiat
metus.`;

const headerText: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Header',
  },
};

const iconName: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Header',
  },
};

const contentText: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Content',
  },
};

const titleLevel: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['1', '2', '3', '4', '5', '6', null] satisfies SbbExpansionPanelElement['titleLevel'][],
};

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['white', 'milk'] satisfies SbbExpansionPanelElement['color'][],
};

const expanded: InputType = {
  control: {
    type: 'boolean',
  },
};

const borderless: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabledInteractive: InputType = {
  control: {
    type: 'boolean',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'l'] satisfies SbbExpansionPanelElement['size'][],
};

const defaultArgTypes: ArgTypes = {
  headerText,
  iconName,
  contentText,
  expanded,
  'title-level': titleLevel,
  color,
  borderless,
  disabled,
  'disabled-interactive': disabledInteractive,
  size,
};

const defaultArgs: Args = {
  headerText: 'Header',
  iconName: undefined,
  contentText: 'Content',
  expanded: false,
  'title-level': titleLevel.options![2],
  color: color.options![0],
  borderless: false,
  disabled: false,
  'disabled-interactive': false,
  size: undefined,
};

const Template = ({
  headerText,
  iconName,
  contentText,
  'disabled-interactive': disabledInteractive,
  ...args
}: Args): TemplateResult => html`
  <sbb-expansion-panel ${sbbSpread(args)}>
    <sbb-expansion-panel-header
      icon-name=${iconName ?? nothing}
      ?disabled-interactive=${disabledInteractive}
    >
      ${headerText}
    </sbb-expansion-panel-header>
    <sbb-expansion-panel-content>${contentText}</sbb-expansion-panel-content>
  </sbb-expansion-panel>
  <p>Content below the accordion.</p>
`;

const TemplateSlottedIcon = ({
  headerText,
  iconName,
  contentText,
  'disabled-interactive': disabledInteractive,
  ...args
}: Args): TemplateResult => html`
  <sbb-expansion-panel ${sbbSpread(args)}>
    <sbb-expansion-panel-header ?disabled-interactive=${disabledInteractive}>
      ${headerText}
      <sbb-icon slot="icon" name=${iconName}></sbb-icon>
    </sbb-expansion-panel-header>
    <sbb-expansion-panel-content>${contentText}</sbb-expansion-panel-content>
  </sbb-expansion-panel>
  <p>Content below the accordion.</p>
`;

const NestedTemplate = ({
  headerText,
  iconName,
  contentText,
  'disabled-interactive': disabledInteractive,
  ...args
}: Args): TemplateResult => html`
  <sbb-expansion-panel ${sbbSpread(args)}>
    <sbb-expansion-panel-header
      icon-name=${iconName ?? nothing}
      ?disabled-interactive=${disabledInteractive}
    >
      ${headerText}
    </sbb-expansion-panel-header>
    <sbb-expansion-panel-content>
      ${Template({ headerText, iconName, contentText })}
    </sbb-expansion-panel-content>
  </sbb-expansion-panel>
  <p>Content below the accordion.</p>
`;

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Milk = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, color: color.options![1] },
});

export const Borderless = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true },
});

export const Disabled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const WithIcon = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, iconName: 'swisspass-medium' },
});

export const WithSlottedIcon = meta.story({
  render: TemplateSlottedIcon,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, iconName: 'swisspass-medium' },
});

export const NoHeadingTag = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, 'title-level': titleLevel.options![6] },
});

export const Expanded = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, expanded: true },
});

export const ExpandedIcon = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, expanded: true, iconName: 'swisspass-medium' },
});

export const LongText = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, headerText: longText, contentText: longText },
});

export const SizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const SizeSWithIcon = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0], iconName: 'swisspass-medium' },
});

export const Nested = meta.story({
  render: NestedTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
