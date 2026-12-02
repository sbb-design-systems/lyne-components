import type { Args, ArgTypes, Decorator, StoryContext } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import type { SbbFormFieldElement } from '../form-field.ts';

import { SbbChipElement } from './chip/chip.component.ts';
import { SbbChipGroupElement } from './chip-group/chip-group.component.ts';
import readme from './readme.md?raw';

import '../chip.ts';
import '../autocomplete.ts';
import '../form-field.ts';
import '../option.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbChipGroupElement.events.input,
        SbbChipGroupElement.events.change,
        SbbChipGroupElement.events.chipinputtokenend,
        SbbChipElement.events.delete,
      ],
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
  title: 'elements/Chip',
});

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const readonly: InputType = {
  control: {
    type: 'boolean',
  },
};

const negative: InputType = {
  control: {
    type: 'boolean',
  },
};

const separatorKeys: InputType = {
  control: {
    type: 'object',
  },
};

const addOnBlur: InputType = {
  control: {
    type: 'boolean',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm', 'l'] satisfies SbbFormFieldElement['size'][],
  table: {
    category: 'Form field',
  },
};

const hiddenLabel: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Form field',
  },
};

const floatingLabel: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Form field',
  },
};

const defaultArgTypes: ArgTypes = {
  disabled,
  readonly,
  negative,
  separatorKeys,
  addOnBlur,
  size,
  hiddenLabel,
  floatingLabel,
};

const defaultArgs: Args = {
  disabled: false,
  readonly: false,
  negative: false,
  separatorKeys: undefined,
  addOnBlur: false,
  size: undefined,
  hiddenLabel: false,
  floatingLabel: false,
};

const Template = (args: Args): TemplateResult => html`
  <form>
    <sbb-form-field
      ?negative=${args.negative}
      size=${args.size || nothing}
      ?hidden-label=${args.hiddenLabel}
      ?floating-label=${args.floatingLabel}
    >
      <label>Label</label>
      <sbb-chip-group
        name="chip-group-1"
        .separatorKeys=${args.separatorKeys || nothing}
        ?add-on-blur=${args.addOnBlur}
      >
        <sbb-chip value="chip 1"></sbb-chip>
        <sbb-chip value="chip 2"></sbb-chip>
        <sbb-chip value="chip 3"></sbb-chip>
        <input placeholder="Placeholder" ?disabled=${args.disabled} ?readonly=${args.readonly} />
      </sbb-chip-group>
    </sbb-form-field>
  </form>
`;

const WithAutocompleteTemplate = (args: Args): TemplateResult => html`
  <sbb-form-field
    ?negative=${args.negative}
    size=${args.size || nothing}
    ?hidden-label=${args.hiddenLabel}
    ?floating-label=${args.floatingLabel}
  >
    <label>Label</label>
    <sbb-chip-group
      name="chip-group-1"
      ?negative=${args.negative}
      .separatorKeys=${args.separatorKeys || nothing}
      ?add-on-blur=${args.addOnBlur}
    >
      <sbb-chip value="chip 1"></sbb-chip>
      <sbb-chip value="chip 2"></sbb-chip>
      <sbb-chip value="chip 3"></sbb-chip>
      <input placeholder="Placeholder" ?disabled=${args.disabled} ?readonly=${args.readonly} />
    </sbb-chip-group>
    <sbb-autocomplete>
      <sbb-option value="Option A">Option A</sbb-option>
      <sbb-option value="Option B">Option B</sbb-option>
      <sbb-option value="Option C">Option C</sbb-option>
    </sbb-autocomplete>
  </sbb-form-field>
`;

const SeparatorKeysTemplate = (args: Args): TemplateResult => html`
  ${Template(args)}
  <br />
  <span>In this example, the <b>comma</b> will trigger the chip creation</span>
`;

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Disabled = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const Readonly = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, readonly: true },
});

export const SizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const SizeM = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const SizeL = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![2] },
});

export const WithAutocomplete = meta.story({
  render: WithAutocompleteTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const WithAutocompleteNegative = meta.story({
  render: WithAutocompleteTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const WithSeparatorKeys = meta.story({
  render: SeparatorKeysTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, separatorKeys: [','] },
});

export const AddOnBlur = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, addOnBlur: true },
});
