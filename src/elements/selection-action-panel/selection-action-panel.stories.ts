import type { Args, ArgTypes } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbCheckboxPanelElement } from '../checkbox-panel/checkbox-panel.component.ts';
import type { SbbRadioButtonElement } from '../radio-button/radio-button.component.ts';

import '../selection-action-panel.ts';
import '../button.ts';
import '../card.ts';
import '../checkbox.ts';
import '../checkbox-group.ts';
import '../checkbox-panel.ts';
import '../form-field.ts';
import '../link.ts';
import '../radio-button.ts';
import '../radio-button-group.ts';
import '../radio-button-panel.ts';
import '../selection-expansion-panel.ts';

import readme from './readme.md?raw';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Selection Action Panel',
});

const input: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['checkbox', 'radio'],
  table: {
    category: 'Group / Input',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xs', 's', 'm'] satisfies SbbCheckboxPanelElement['size'][],
  table: {
    category: 'Group / Input',
  },
};

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['white', 'milk'],
  table: {
    category: 'Input',
  },
};

const borderless: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Input',
  },
};

const checkedInput: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Input',
  },
};

const disabledInput: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Input',
  },
};

const basicArgTypes: ArgTypes = {
  input,
  size,
  color,
  borderless,
  checkedInput,
  disabledInput,
};

const basicArgs: Args = {
  input: input.options![0],
  size: undefined,
  color: color.options![0],
  borderless: false,
  checkedInput: false,
  disabledInput: false,
};

const cardBadge = (): TemplateResult => html`<sbb-card-badge>ab CHF 26.50</sbb-card-badge>`;

const subtext = (): TemplateResult => html` <span slot="subtext">Subtext</span>`;

const actionButton = (disabled: boolean): TemplateResult => html`
  <sbb-secondary-button ?disabled=${disabled} icon-name="arrow-right-small"> </sbb-secondary-button>
`;

const checkboxPanel = (
  checked: boolean,
  disabled: boolean,
  size: SbbCheckboxPanelElement['size'],
  borderless: boolean,
  color: string,
): TemplateResult => html`
  <sbb-checkbox-panel
    ?checked=${checked}
    ?disabled=${disabled}
    size=${size || nothing}
    color=${color}
    ?borderless=${borderless}
  >
    Value one ${subtext()}
  </sbb-checkbox-panel>
`;

const radioButtonPanel = (
  checked: boolean,
  disabled: boolean,
  size: SbbRadioButtonElement['size'],
  borderless: boolean,
  color: string,
): TemplateResult => html`
  <sbb-radio-button-panel
    value="Value one"
    ?checked=${checked}
    ?disabled=${disabled}
    size=${size || nothing}
    color=${color}
    ?borderless=${borderless}
  >
    Value one ${subtext()}
  </sbb-radio-button-panel>
`;

const Template = ({
  checkedInput,
  disabledInput,
  input,
  size,
  color,
  borderless,
  ...args
}: Args): TemplateResult => html`
  <sbb-selection-action-panel ${sbbSpread(args)}>
    ${
      input === 'checkbox'
        ? checkboxPanel(checkedInput, disabledInput, size, borderless, color)
        : radioButtonPanel(checkedInput, disabledInput, size, borderless, color)
    }
    ${actionButton(disabledInput)} ${cardBadge()}
  </sbb-selection-action-panel>
`;

const WithExpansionPanelTemplate = ({
  checkedInput,
  disabledInput,
  input,
  size,
  color,
  borderless,
  ...args
}: Args): TemplateResult => html`
  <sbb-selection-expansion-panel ${sbbSpread(args)}>
    <sbb-selection-action-panel>
      ${
        input === 'checkbox'
          ? checkboxPanel(checkedInput, disabledInput, size, borderless, color)
          : radioButtonPanel(checkedInput, disabledInput, size, borderless, color)
      }
      ${actionButton(disabledInput)} ${cardBadge()}
    </sbb-selection-action-panel>
    <div slot="content">
      Inner Content
      <sbb-block-link-button icon-name="chevron-small-right-small" icon-placement="end">
        Link
      </sbb-block-link-button>
    </div>
  </sbb-selection-expansion-panel>
`;

const WithCheckboxGroupTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-checkbox-group orientation="vertical" horizontal-from="large" size=${size || nothing}>
    <sbb-selection-action-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?checked=${checkedInput} color=${color} ?borderless=${borderless}>
        Value one ${subtext()}
      </sbb-checkbox-panel>
      ${actionButton(false)} ${cardBadge()}
    </sbb-selection-action-panel>

    <sbb-selection-action-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?disabled=${disabledInput} color=${color} ?borderless=${borderless}>
        Value two ${subtext()}
      </sbb-checkbox-panel>
      ${actionButton(disabledInput)} ${cardBadge()}
    </sbb-selection-action-panel>

    <sbb-selection-action-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel color=${color} ?borderless=${borderless}>
        Value three ${subtext()}
      </sbb-checkbox-panel>
      ${actionButton(false)} ${cardBadge()}
    </sbb-selection-action-panel>
  </sbb-checkbox-group>
`;

const WithRadioButtonGroupTemplate = ({
  checkedInput,
  disabledInput,
  allowEmptySelection,
  size,
  color,
  borderless,
  ...args
}: Args): TemplateResult => html`
  <sbb-radio-button-group
    orientation="vertical"
    horizontal-from="large"
    ?allow-empty-selection=${allowEmptySelection}
    size=${size || nothing}
  >
    <sbb-selection-action-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel
        value="Value one"
        ?checked=${checkedInput}
        color=${color}
        ?borderless=${borderless}
      >
        Value one ${subtext()}
      </sbb-radio-button-panel>
      ${actionButton(false)} ${cardBadge()}
    </sbb-selection-action-panel>

    <sbb-selection-action-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel
        value="Value two"
        ?disabled=${disabledInput}
        color=${color}
        ?borderless=${borderless}
      >
        Value two ${subtext()}
      </sbb-radio-button-panel>
      ${actionButton(disabledInput)} ${cardBadge()}
    </sbb-selection-action-panel>

    <sbb-selection-action-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel value="Value three" color=${color} ?borderless=${borderless}>
        Value three ${subtext()}
      </sbb-radio-button-panel>
      ${actionButton(false)} ${cardBadge()}
    </sbb-selection-action-panel>
  </sbb-radio-button-group>
`;

export const WithCheckbox = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const WithRadioButton = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs, input: 'radio' },
});

export const SizeS = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: size.options![1] },
});

export const Checked = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true },
});

export const Disabled = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs, disabledInput: true },
});

export const Milk = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs, color: 'milk' },
});

export const Borderless = meta.story({
  render: Template,
  argTypes: basicArgTypes,
  args: { ...basicArgs, borderless: true },
});

export const WithExpansionPanel = meta.story({
  render: WithExpansionPanelTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

const groupArgTypes = { ...basicArgTypes };
const groupArg = { ...basicArgs };
delete groupArgTypes.input;
delete groupArg.input;

export const WithCheckboxGroup = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: groupArgTypes,
  args: { ...groupArg, checkedInput: true, disabledInput: true },
});

export const WithRadioButtonGroup = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: groupArgTypes,
  args: { ...groupArg, checkedInput: true, disabledInput: true },
});
