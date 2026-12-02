import type { Args, ArgTypes, Decorator, StoryContext } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { type StyleInfo, styleMap } from 'lit/directives/style-map.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';

import { SbbAutocompleteGridElement } from './autocomplete-grid/autocomplete-grid.component.ts';
import type { SbbAutocompleteGridButtonElement } from './autocomplete-grid-button/autocomplete-grid-button.component.ts';
import { SbbAutocompleteGridOptionElement } from './autocomplete-grid-option/autocomplete-grid-option.component.ts';
import readme from './readme.md?raw';

import '@sbb-esta/lyne-elements/card.js';
import '@sbb-esta/lyne-elements/form-field.js';
import '../autocomplete-grid.ts';

const meta = preview.meta<Args>({
  decorators: [
    withActions as Decorator,
    (story, context) =>
      html`<div class=${context.args.ellipsis ? `sbb-options-nowrap` : ``}>${story()}</div>`,
  ],
  parameters: {
    actions: {
      handles: [
        SbbAutocompleteGridElement.events.beforeopen,
        SbbAutocompleteGridElement.events.open,
        SbbAutocompleteGridElement.events.close,
        SbbAutocompleteGridElement.events.beforeclose,
        'change',
        'input',
        'click',
        SbbAutocompleteGridOptionElement.events.optionselected,
      ],
    },
    backgroundColor: (context: StoryContext) =>
      context.args.negative
        ? 'var(--sbb-background-color-1-negative)'
        : 'var(--sbb-background-color-1)',
    docs: {
      // Setting the iFrame height ensures that the story has enough space when used in the docs section.
      story: { inline: false, iframeHeight: '500px' },
      description: {
        component: readme,
      },
    },
  },
  title: 'experimental/Autocomplete Grid',
});

const getOption = (event: Event): void => {
  const button = event.target as SbbAutocompleteGridButtonElement;
  const div: HTMLDivElement = document.createElement('div');
  div.innerText = `Button '${button.iconName}' clicked on row '${button.option?.textContent}' / value: '${button.option?.value}'`;
  (event.currentTarget as HTMLElement).closest('div')!.querySelector('#container')!.prepend(div);
};

const codeStyle: Readonly<StyleInfo> = {
  padding: 'var(--sbb-spacing-fixed-1x) var(--sbb-spacing-fixed-2x)',
  borderRadius: 'var(--sbb-border-radius-4x)',
  backgroundColor: 'var(--sbb-background-color-4)',
};

const textBlock = (): TemplateResult => html`
  <sbb-card color="milk" style="margin-block-start: 1rem">
    This text block has a <code style=${styleMap(codeStyle)}>z-index</code> greater than the form
    field, but it must always be covered by the autocomplete overlay.
  </sbb-card>
`;

const aboveDecorator: Decorator = (story) => html`
  <div
    style="inset-block-end: 2rem; inset-inline-start: 2rem; position: absolute; max-width: calc(100% - 4rem);"
  >
    ${story()}
  </div>
`;

const scrollDecorator: Decorator = (story) => html`
  <div style="height: 175vh; display: flex; align-items: center;">${story()}</div>
`;

const negative: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const readonly: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const preserveIconSpace: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const autoActiveFirstOption: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const autoSelectActiveOption: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const autoSelectActiveOptionOnBlur: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Autocomplete',
  },
};

const position: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['auto', 'below', 'above'],
  table: {
    category: 'Autocomplete',
  },
};

const borderless: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Form field',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm'] satisfies SbbAutocompleteGridElement['size'][],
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

const optionIconName: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Option',
  },
};

const disableOption: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Option',
  },
};

const ellipsis: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Option',
  },
};

const buttonIconName: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Button',
  },
};

const disableGroup: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Option group',
  },
};

const defaultArgTypes: ArgTypes = {
  // Form field args
  negative,
  borderless,
  size,
  floatingLabel,

  // Input args
  disabled,
  readonly,

  // Autocomplete args
  preserveIconSpace,
  autoActiveFirstOption,
  autoSelectActiveOption,
  autoSelectActiveOptionOnBlur,
  position,

  // Option args
  optionIconName,
  disableOption,
  ellipsis,

  // Button args
  buttonIconName,
};

const withGroupsArgTypes: ArgTypes = {
  ...defaultArgTypes,

  // Option group args
  disableGroup,
};

const defaultArgs: Args = {
  // Form field args
  negative: false,
  borderless: false,
  size: undefined,
  floatingLabel: false,

  // Input args
  disabled: false,
  readonly: false,

  // Autocomplete args
  preserveIconSpace: true,
  autoActiveFirstOption: false,
  autoSelectActiveOption: false,
  autoSelectActiveOptionOnBlur: false,
  position: position.options![0],

  // Option args
  optionIconName: 'clock-small',
  disableOption: false,
  ellipsis: false,

  // Button args
  buttonIconName: 'pen-small',
};

const withGroupsDefaultArgs: Args = {
  ...defaultArgs,

  // Option group args
  disableGroup: false,
};

const createRows1 = (
  optionIconName: string,
  buttonIconName: string,
  disableOption: boolean,
): TemplateResult => html`
  ${repeat(
    new Array(3),
    (_, i: number) => html`
      <sbb-autocomplete-grid-row>
        <sbb-autocomplete-grid-option
          value=${`1-${i + 1}`}
          icon-name=${optionIconName || nothing}
          ?disabled=${disableOption && i === 1}
          >${`Option 1-${i + 1}`}${
            i === 2 ? ` with a long text which can wrap` : ``
          }</sbb-autocomplete-grid-option
        >
        <sbb-autocomplete-grid-cell>
          <sbb-autocomplete-grid-button
            icon-name=${buttonIconName}
            aria-label=${buttonIconName}
            ?disabled=${disableOption && i === 1}
            @click=${(event: Event) => getOption(event)}
          ></sbb-autocomplete-grid-button>
        </sbb-autocomplete-grid-cell>
      </sbb-autocomplete-grid-row>
    `,
  )}
`;

const createRows2 = (buttonIconName: string, disableOption: boolean): TemplateResult => html`
  ${repeat(
    new Array(3),
    (_, i: number) => html`
      <sbb-autocomplete-grid-row>
        <sbb-autocomplete-grid-option value=${`2-${i + 1}`} ?disabled=${disableOption && i === 1}
          >${`Option 2-${i + 1}`}</sbb-autocomplete-grid-option
        >
        <sbb-autocomplete-grid-cell>
          <sbb-autocomplete-grid-button
            icon-name=${buttonIconName}
            aria-label=${buttonIconName}
            ?disabled=${disableOption && i === 1}
            @click=${(event: Event) => getOption(event)}
          ></sbb-autocomplete-grid-button>
        </sbb-autocomplete-grid-cell>
        <sbb-autocomplete-grid-cell>
          <sbb-autocomplete-grid-button
            icon-name="trash-small"
            aria-label="trash-small"
            ?disabled=${disableOption && i === 1}
            @click=${(event: Event) => getOption(event)}
          ></sbb-autocomplete-grid-button>
        </sbb-autocomplete-grid-cell>
      </sbb-autocomplete-grid-row>
    `,
  )}
`;

const Template = (args: Args): TemplateResult => html`
  <div>
    <sbb-form-field
      ?negative=${args.negative}
      ?borderless=${args.borderless}
      size=${args.size || nothing}
      ?floating-label=${args.floatingLabel}
    >
      <label>Label</label>
      <input
        placeholder="Placeholder"
        aria-label="Listed options have extra buttons, use arrow keys to reach them."
        ?disabled=${args.disabled}
        ?readonly=${args.readonly}
      />
      <sbb-autocomplete-grid
        position=${args.position}
        ?preserve-icon-space=${args.preserveIconSpace}
        ?auto-active-first-option=${args.autoActiveFirstOption}
        ?auto-select-active-option=${args.autoSelectActiveOption}
        ?auto-select-active-option-on-blur=${args.autoSelectActiveOptionOnBlur}
      >
        ${createRows1(args.optionIconName, args.buttonIconName, args.disableOption)}
        ${createRows2(args.buttonIconName, args.disableOption)}
      </sbb-autocomplete-grid>
    </sbb-form-field>
    ${textBlock()}
    <div
      id="container"
      style=${styleMap({
        color: args.negative ? 'var(--sbb-color-1-negative)' : 'var(--sbb-color-1)',
        paddingBlock: '1rem',
      })}
    ></div>
  </div>
`;

const OptionGroupTemplate = (args: Args): TemplateResult => html`
  <div>
    <sbb-form-field
      ?negative=${args.negative}
      ?borderless=${args.borderless}
      ?floating-label=${args.floatingLabel}
      size=${args.size || nothing}
    >
      <label>Label</label>
      <input
        placeholder="Placeholder"
        aria-label="Listed options have extra buttons, use arrow keys to reach them."
        ?disabled=${args.disabled}
        ?readonly=${args.readonly}
      />
      <sbb-autocomplete-grid
        position=${args.position}
        ?preserve-icon-space=${args.preserveIconSpace}
        ?auto-active-first-option=${args.autoActiveFirstOption}
        ?auto-select-active-option=${args.autoSelectActiveOption}
        ?auto-select-active-option-on-blur=${args.autoSelectActiveOptionOnBlur}
      >
        <sbb-autocomplete-grid-row>
          <sbb-autocomplete-grid-option value="Current location" icon-name="gps-small"
            >Current location</sbb-autocomplete-grid-option
          >
        </sbb-autocomplete-grid-row>
        <sbb-autocomplete-grid-optgroup label="Group 1" ?disabled=${args.disableGroup}>
          ${createRows1(args.optionIconName, args.buttonIconName, args.disableOption)}
        </sbb-autocomplete-grid-optgroup>
        <sbb-autocomplete-grid-optgroup label="Group 2">
          ${createRows2(args.buttonIconName, args.disableOptio1n)}
        </sbb-autocomplete-grid-optgroup>
      </sbb-autocomplete-grid>
    </sbb-form-field>
    ${textBlock()}
    <div
      id="container"
      style=${styleMap({
        color: args.negative ? 'var(--sbb-color-1-negative)' : 'var(--sbb-color-1)',
        paddingBlock: '1rem',
      })}
    ></div>
  </div>
`;

export const Basic = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Negative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const BasicSizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const BasicSizeM = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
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

export const NoIcon = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, optionIconName: undefined },
});

export const NoIconNoIconSpace = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, optionIconName: undefined, preserveIconSpace: false },
});

export const Borderless = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true },
});

export const BorderlessNegative = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true, negative: true },
});

export const BorderlessSizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true, size: size.options![0] },
});

export const FloatingLabel = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, floatingLabel: true },
});

export const FloatingLabelSizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, floatingLabel: true, size: size.options![0] },
});

export const BasicOpenAbove = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
  decorators: [aboveDecorator],
});

export const BorderlessOpenAbove = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true },
  decorators: [aboveDecorator],
});

export const DisableOption = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disableOption: true },
});

export const NegativeDisableOption = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true, disableOption: true },
});

export const WithOptionGroup = meta.story({
  render: OptionGroupTemplate,
  argTypes: withGroupsArgTypes,
  args: { ...withGroupsDefaultArgs },
});

export const WithOptionGroupSizeS = meta.story({
  render: OptionGroupTemplate,
  argTypes: withGroupsArgTypes,
  args: { ...withGroupsDefaultArgs, size: size.options![0] },
});

export const WithOptionGroupNegative = meta.story({
  render: OptionGroupTemplate,
  argTypes: withGroupsArgTypes,
  args: { ...withGroupsDefaultArgs, negative: true },
});

export const WithOptionGroupDisabled = meta.story({
  render: OptionGroupTemplate,
  argTypes: withGroupsArgTypes,
  args: { ...withGroupsDefaultArgs, disableGroup: true },
});

export const WithOptionGroupNegativeDisabled = meta.story({
  render: OptionGroupTemplate,
  argTypes: withGroupsArgTypes,
  args: { ...withGroupsDefaultArgs, negative: true, disableGroup: true },
});

export const WithOptionGroupNegativeOptionDisabled = meta.story({
  render: OptionGroupTemplate,
  argTypes: withGroupsArgTypes,
  args: { ...withGroupsDefaultArgs, negative: true, disableOption: true },
});

export const Scroll = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
  decorators: [scrollDecorator],
});
