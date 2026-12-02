import type { Args, ArgTypes, Decorator, StoryContext } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import type { StyleInfo } from 'lit/directives/style-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbErrorElement } from '../form-field.ts';
import { SbbOptionElement } from '../option.ts';

import readme from './readme.md?raw';
import { SbbSelectElement } from './select.component.ts';

import '../card.ts';
import '../form-field.ts';
import '../select.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.negative
        ? 'var(--sbb-background-color-2-negative)'
        : 'var(--sbb-background-color-2)',
    actions: {
      handles: [
        SbbSelectElement.events.change,
        SbbSelectElement.events.close,
        SbbSelectElement.events.open,
        SbbSelectElement.events.beforeclose,
        SbbSelectElement.events.beforeopen,
        SbbOptionElement.events.optionselected,
      ],
    },
    docs: {
      // Setting the iFrame height ensures that the story has enough space when used in the docs section.
      story: { inline: false, iframeHeight: '500px' },
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Select',
});

const complexValueArray = [
  { id: 0, name: 'Option 1' },
  { id: 1, name: 'Option 2' },
];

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
  options: ['s', 'm'] satisfies SbbSelectElement['size'][],
  table: {
    category: 'Form field',
  },
};

const negative: InputType = {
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

const value: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['Option 1', 'Option 2'],
  table: {
    category: 'Select',
  },
};

const multiple: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Select',
  },
};

const placeholder: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Select',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Select',
  },
};

const required: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Select',
  },
};

const readonly: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Select',
  },
};

const numberOfOptions: InputType = {
  control: {
    type: 'number',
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

const withOptionGroup: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Option group',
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
  borderless,
  size,
  negative,
  floatingLabel,
  value,
  multiple,
  placeholder,
  disabled,
  required,
  readonly,
  numberOfOptions,
  disableOption,
  withOptionGroup,
  disableGroup,
};

const defaultArgs: Args = {
  borderless: false,
  size: undefined,
  negative: false,
  floatingLabel: false,
  value: undefined,
  multiple: false,
  placeholder: 'Please select value.',
  disabled: false,
  required: false,
  readonly: false,
  numberOfOptions: 5,
  disableOption: false,
  withOptionGroup: false,
  disableGroup: false,
};

const changeEventHandler = (event: Event): void => {
  const div = document.createElement('div');
  div.innerText = `current value is: ${(event.target as SbbSelectElement).getDisplayValue()}`;
  document.getElementById('container-value')!.append(div);
};

const codeStyle: Readonly<StyleInfo> = {
  padding: 'var(--sbb-spacing-fixed-1x) var(--sbb-spacing-fixed-2x)',
  borderRadius: 'var(--sbb-border-radius-4x)',
  backgroundColor: 'var(--sbb-background-color-4)',
};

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

const valueEllipsis: string = 'This label name is so long that it needs ellipsis to fit.';

const textBlock = (text: string | null = null): TemplateResult => {
  return html`
    <sbb-card color="milk" style="margin-block-start: 1rem">
      ${
        !text
          ? html`
              <span>
                This text block has a <code style=${styleMap(codeStyle)}>z-index</code> greater than
                the form field, but it must always be covered by the select overlay.
              </span>
            `
          : text
      }
    </sbb-card>
  `;
};

const createOptions = (
  numberOfOptions: number,
  disableOption: boolean,
  group: string | boolean,
  selectValue: string | undefined = undefined,
): TemplateResult[] => {
  return new Array(numberOfOptions).fill(null).map((_, i) => {
    const value = group ? `Option ${i + 1} ${' - ' + group}` : `Option ${i + 1}`;
    const selected = Array.isArray(selectValue)
      ? selectValue.includes(value)
      : selectValue === value;
    return html`
      <sbb-option
        .value=${group ? `${group}-${i}` : i}
        ?disabled=${disableOption && i < 2}
        ?selected=${selected}
      >
        ${value}
      </sbb-option>
    `;
  });
};

const createComplexValueOptions = (
  numberOfOptions: number,
  disableOption: boolean,
): TemplateResult[] => {
  return new Array(numberOfOptions).fill(null).map((_, i) => {
    const value = { id: i, name: `Option ${i + 1}` };
    return html`
      <sbb-option .value=${value} ?disabled=${disableOption && i < 2}> ${value.name} </sbb-option>
    `;
  });
};

const createOptionsGroup = (
  numberOfOptions: number,
  disableOption: boolean,
  disableGroup: boolean,
): TemplateResult => html`
  <sbb-optgroup label="Group 1" ?disabled=${disableGroup}>
    ${createOptions(numberOfOptions, disableOption, '1')}
  </sbb-optgroup>
  <sbb-optgroup label="Group 2">
    ${createOptions(numberOfOptions, disableOption, '2')}
  </sbb-optgroup>
`;

const FormFieldTemplate = ({
  borderless,
  size,
  negative,
  floatingLabel,
  numberOfOptions,
  disableOption,
  withOptionGroup,
  disableGroup,
  ...args
}: Args): TemplateResult => html`
  <div>
    <sbb-form-field
      ?borderless=${borderless}
      size=${size || nothing}
      ?negative=${negative}
      ?floating-label=${floatingLabel}
    >
      <label>Select</label>
      <sbb-select ${sbbSpread(args)} @change=${(event: Event) => changeEventHandler(event)}>
        ${
          withOptionGroup
            ? createOptionsGroup(numberOfOptions, disableOption, disableGroup)
            : createOptions(numberOfOptions, disableOption, false, args.value)
        }
      </sbb-select>
    </sbb-form-field>
    ${textBlock()}
  </div>
  <div id="container-value" style="margin-block-start: 2rem; color: var(--sbb-color-smoke);"></div>
`;

const CompareWithTemplate = ({
  borderless,
  size,
  negative,
  floatingLabel,
  numberOfOptions,
  disableOption,
  value,
  ...args
}: Args): TemplateResult => html`
  <div>
    <sbb-form-field
      ?borderless=${borderless}
      size=${size || nothing}
      ?negative=${negative}
      ?floating-label=${floatingLabel}
    >
      <label>Select</label>
      <sbb-select
        ${sbbSpread(args)}
        .value=${value ? complexValueArray.find((v) => value === v.name) : undefined}
        @change=${(event: Event) => changeEventHandler(event)}
        .compareWith=${(v1: any, v2: any) => v1?.id === v2?.id}
      >
        ${createComplexValueOptions(numberOfOptions, disableOption)}
      </sbb-select>
    </sbb-form-field>
    ${textBlock()}
  </div>
  <div id="container-value" style="margin-block-start: 2rem; color: var(--sbb-color-smoke);"></div>
`;

const SelectEllipsisTemplate = ({
  borderless,
  size,
  negative,
  floatingLabel,
  numberOfOptions,
  disableOption,
  withOptionGroup,
  disableGroup,
  ...args
}: Args): TemplateResult => {
  const ellipsisSelected = valueEllipsis === args.value;
  if (args.multiple && args.value) {
    args.value = [args.value];
  }

  return html`
    <div>
      <sbb-form-field
        ?borderless=${borderless}
        size=${size || nothing}
        ?negative=${negative}
        ?floating-label=${floatingLabel}
      >
        <label>Select</label>
        <sbb-select ${sbbSpread(args)} @change=${(event: Event) => changeEventHandler(event)}>
          <sbb-option value=${valueEllipsis} ?selected=${ellipsisSelected}>
            ${valueEllipsis}
          </sbb-option>
          ${
            withOptionGroup
              ? createOptionsGroup(numberOfOptions, disableOption, disableGroup)
              : createOptions(numberOfOptions, disableOption, false, args.value)
          }
        </sbb-select>
      </sbb-form-field>
      ${textBlock()}
    </div>
    <div
      id="container-value"
      style="margin-block-start: 2rem; color: var(--sbb-color-smoke);"
    ></div>
  `;
};

const FormFieldTemplateWithError = ({
  borderless,
  size,
  negative,
  floatingLabel,
  numberOfOptions,
  disableOption,
  withOptionGroup,
  disableGroup,
  ...args
}: Args): TemplateResult => {
  if (args.multiple && args.value) {
    args.value = [args.value];
  }
  const error: SbbErrorElement = document.createElement('sbb-error');
  error.textContent = 'Error';

  return html`
    <div>
      <sbb-form-field
        ?borderless=${borderless}
        size=${size || nothing}
        ?negative=${negative}
        ?floating-label=${floatingLabel}
        id="sbb-form-field"
      >
        <label>Select</label>
        <sbb-select
          ${sbbSpread(args)}
          id="sbb-select"
          class="sbb-invalid"
          @change=${(event: Event) => {
            if ((event.target as SbbSelectElement).value !== '') {
              error.remove();
              document.getElementById('sbb-select')!.classList.remove('sbb-invalid');
            } else {
              document.getElementById('sbb-form-field')!.append(error);
              document.getElementById('sbb-select')!.classList.add('sbb-invalid');
            }
          }}
        >
          ${
            withOptionGroup
              ? createOptionsGroup(numberOfOptions, disableOption, disableGroup)
              : createOptions(numberOfOptions, disableOption, false, args.value)
          }
        </sbb-select>
        ${error}
      </sbb-form-field>
      ${textBlock()}
    </div>
  `;
};

const KeyboardInteractionTemplate = ({
  borderless,
  size,
  negative,
  floatingLabel,
  ...args
}: Args): TemplateResult => html`
  <sbb-form-field
    ?borderless=${borderless}
    size=${size || nothing}
    ?negative=${negative}
    ?floating-label=${floatingLabel}
  >
    <label>Select</label>
    <sbb-select
      ?multiple=${args.multiple}
      placeholder=${args.placeholder}
      @change=${(event: Event) => changeEventHandler(event)}
    >
      <sbb-option value="TI - Bellinzona">Bellinzona</sbb-option>
      <sbb-option value="BE - Bern">Bern</sbb-option>
      <sbb-option value="GR - Chur">Chur</sbb-option>
      <sbb-option value="GL - Glarus">Glarus</sbb-option>
      <sbb-option value="TI - Lugano">Lugano</sbb-option>
      <sbb-option value="ZH - Winterthur">Winterthur</sbb-option>
      <sbb-option value="VS - Zermatt">Zermatt</sbb-option>
      <sbb-option value="ZH - Zürich">Zürich</sbb-option>
    </sbb-select>
  </sbb-form-field>
  ${textBlock('Focus the select and type letters with closed or open panel.')}
  <div id="container-value" style="margin-block-start: 2rem; color: var(--sbb-color-smoke);"></div>
`;

export const SingleSelect = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const SingleSelectNegative = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, negative: true },
});

export const MultipleSelect = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, multiple: true },
});

export const MultipleSelectNegative = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, multiple: true, negative: true },
});

export const SingleSelectSizeS = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const MultipleSelectSizeS = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, multiple: true, size: size.options![1] },
});

export const SingleSelectWithGrouping = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, withOptionGroup: true },
});

export const MultipleSelectWithGrouping = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, multiple: true, withOptionGroup: true },
});

const ellipsisArgTypes: ArgTypes = {
  ...defaultArgTypes,
  value: { ...value, options: [...value.options!, valueEllipsis] },
};

const compareWithArgTypes: ArgTypes = {
  ...defaultArgTypes,
  value: { ...value, options: [...value.options!] },
};

export const SingleSelectEllipsis = meta.story({
  render: SelectEllipsisTemplate,
  argTypes: ellipsisArgTypes,
  args: { ...defaultArgs, value: valueEllipsis },
});

export const MultipleSelectEllipsis = meta.story({
  render: SelectEllipsisTemplate,
  argTypes: ellipsisArgTypes,
  args: { ...defaultArgs, multiple: true, value: valueEllipsis },
});

export const SingleSelectCompareWith = meta.story({
  render: CompareWithTemplate,
  argTypes: compareWithArgTypes,
  args: { ...defaultArgs },
});

export const MultipleSelectCompareWith = meta.story({
  render: CompareWithTemplate,
  argTypes: compareWithArgTypes,
  args: { ...defaultArgs, multiple: true },
});

export const Required = meta.story({
  render: FormFieldTemplateWithError,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, required: true },
});

export const Disabled = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const Readonly = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, readonly: true },
});

export const Borderless = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true },
});

export const BorderlessNegative = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true, negative: true },
});

export const BorderlessOpenAbove = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, borderless: true },
  decorators: [aboveDecorator],
});

export const InScrollableContainer = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
  decorators: [scrollDecorator],
});

export const DisableOption = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disableOption: true },
});

export const DisableOptionGroup = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, withOptionGroup: true, disableGroup: true },
});

export const DisableOptionGroupNegative = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, withOptionGroup: true, disableGroup: true, negative: true },
});

export const DisableMultipleOption = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    multiple: true,
    withOptionGroup: true,
    disableOption: true,
  },
});

export const DisableMultipleOptionNegative = meta.story({
  render: FormFieldTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    multiple: true,
    withOptionGroup: true,
    disableOption: true,
    negative: true,
  },
});

export const KeyboardInteraction = meta.story({
  render: KeyboardInteractionTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
