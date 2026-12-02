import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import type { StyleInfo } from 'lit/directives/style-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbCheckboxGroupElement } from '../checkbox-group/checkbox-group.component.ts';
import type { SbbCheckboxPanelElement } from '../checkbox-panel/checkbox-panel.component.ts';
import type { SbbErrorElement } from '../form-field.ts';
import type { SbbRadioButtonGroupElement } from '../radio-button-group.ts';
import type { SbbRadioButtonPanelElement } from '../radio-button-panel/radio-button-panel.component.ts';

import readme from './readme.md?raw';
import { SbbSelectionExpansionPanelElement } from './selection-expansion-panel.component.ts';

import '../button.ts';
import '../card.ts';
import '../checkbox.ts';
import '../checkbox-group.ts';
import '../checkbox-panel.ts';
import '../divider.ts';
import '../form-field.ts';
import '../icon.ts';
import '../link.ts';
import '../popover.ts';
import '../radio-button.ts';
import '../radio-button-group.ts';
import '../radio-button-panel.ts';
import '../selection-expansion-panel.ts';
import '../title.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbSelectionExpansionPanelElement.events.open,
        SbbSelectionExpansionPanelElement.events.close,
        SbbSelectionExpansionPanelElement.events.beforeopen,
        SbbSelectionExpansionPanelElement.events.beforeclose,
      ],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Selection Expansion Panel',
});

const forceOpen: InputType = {
  control: {
    type: 'boolean',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xs', 's', 'm'] as
    | SbbCheckboxPanelElement['size'][]
    | SbbCheckboxGroupElement['size'][]
    | SbbRadioButtonPanelElement['size'][]
    | SbbRadioButtonGroupElement['size'][],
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
  'force-open': forceOpen,
  color,
  borderless,
  size,
  checkedInput,
  disabledInput,
};

const basicArgs: Args = {
  'force-open': false,
  color: color.options![0],
  borderless: false,
  size: undefined,
  checkedInput: false,
  disabledInput: false,
};

const suffixStyle: Readonly<StyleInfo> = {
  display: 'flex',
  alignItems: 'center',
  marginInlineStart: 'auto',
};

const cardBadge = (): TemplateResult =>
  html`<sbb-card-badge aria-label="Special offer">%</sbb-card-badge>`;

const suffixAndSubtext = (size: string): TemplateResult => html`
  <span slot="subtext">Subtext</span>
  <span slot="suffix" style=${styleMap(suffixStyle)}>
    <sbb-icon name="diamond-small" style="margin-inline: var(--sbb-spacing-fixed-2x);"></sbb-icon>
    <span class=${`sbb-text--bold sbb-text-${size ?? 'm'}`}>CHF 40.00</span>
  </span>
`;

const innerContent = (): TemplateResult => html`
  <div slot="content">
    Inner Content
    <sbb-block-link-button icon-name="chevron-small-right-small" icon-placement="end">
      Link
    </sbb-block-link-button>
  </div>
`;

const WithCheckboxTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-selection-expansion-panel ${sbbSpread(args)}>
    <sbb-checkbox-panel
      ?checked=${checkedInput}
      ?disabled=${disabledInput}
      size=${size || nothing}
      ?borderless=${borderless}
      color=${color}
    >
      Value one ${suffixAndSubtext(size)} ${cardBadge()}
    </sbb-checkbox-panel>
    ${innerContent()}
  </sbb-selection-expansion-panel>
`;

const WithRadioButtonTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-selection-expansion-panel ${sbbSpread(args)}>
    <sbb-radio-button-panel
      value="Value one"
      ?checked=${checkedInput}
      ?disabled=${disabledInput}
      size=${size || nothing}
      ?borderless=${borderless}
      color=${color}
    >
      Value one ${suffixAndSubtext(size)} ${cardBadge()}
    </sbb-radio-button-panel>
    ${innerContent()}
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
    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?checked=${checkedInput} ?borderless=${borderless} color=${color}>
        Value one ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-checkbox-panel>
      ${innerContent()}
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?disabled=${disabledInput} ?borderless=${borderless} color=${color}>
        Value two ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-checkbox-panel>
      ${innerContent()}
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?borderless=${borderless} color=${color}>
        Value three ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-checkbox-panel>
      ${innerContent()}
    </sbb-selection-expansion-panel>
  </sbb-checkbox-group>
`;

const WithRadioButtonGroupTemplate = ({
  checkedInput,
  disabledInput,
  allowEmptySelection,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-radio-button-group
    orientation="vertical"
    horizontal-from="large"
    ?allow-empty-selection=${allowEmptySelection}
    size=${size || nothing}
  >
    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel
        value="Value one"
        ?checked=${checkedInput}
        ?borderless=${borderless}
        color=${color}
      >
        Value one ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-radio-button-panel>
      ${innerContent()}
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel
        value="Value two"
        ?disabled=${disabledInput}
        ?borderless=${borderless}
        color=${color}
      >
        Value two ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-radio-button-panel>
      ${innerContent()}
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel value="Value three" ?borderless=${borderless} color=${color}>
        Value three ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-radio-button-panel>
      ${innerContent()}
    </sbb-selection-expansion-panel>
  </sbb-radio-button-group>
`;

const TicketsOptionsExampleTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-checkbox-group orientation="vertical" horizontal-from="large" size=${size || nothing}>
    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?checked=${checkedInput} ?borderless=${borderless} color=${color}>
        Saving ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-checkbox-panel>
      <div slot="content">
        <sbb-radio-button-group orientation="vertical" value="non-flex">
          <sbb-radio-button value="non-flex" style="width: 100%;">
            Non-Flex
            <span
              style="margin-inline-start: auto; color: light-dark(var(--sbb-color-granite), var(--sbb-color-smoke));"
            >
              <span class="sbb-text-m">CHF 0.00</span>
            </span>
          </sbb-radio-button>
          <sbb-radio-button value="semi-flex" style="width: 100%;">
            Semi-Flex
            <span
              style="margin-inline-start: auto; color: light-dark(var(--sbb-color-granite), var(--sbb-color-smoke));"
            >
              <span class="sbb-text-m">+ CHF 5.00</span>
            </span>
          </sbb-radio-button>
        </sbb-radio-button-group>
        <sbb-divider style="margin-block: var(--sbb-spacing-responsive-xxs);"></sbb-divider>
        <span style="color: light-dark(var(--sbb-color-granite), var(--sbb-color-smoke));">
          <div
            style="display: flex; align-items: center; gap: var(--sbb-spacing-fixed-1x); color:var(--sbb-color-2);"
          >
            1 x 0 x Supersaver ticket, Half-Fare Card${' '}
            <sbb-mini-button
              id="popover-trigger-1"
              icon-name="circle-information-small"
            ></sbb-mini-button>
          </div>
          <div>Valid: Thu., 03.11.2022 until Fri., 04.11.2022 05:00</div>
        </span>
        <sbb-popover trigger="popover-trigger-1" hover-trigger>
          <sbb-title level="2" visual-level="6" style="margin-block-start: 0">
            Popover title.
          </sbb-title>
          <span class="sbb-text-s">Simple popover</span>
        </sbb-popover>
      </div>
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel ?disabled=${disabledInput} ?borderless=${borderless} color=${color}>
        City offer ${suffixAndSubtext(size)} ${cardBadge()}
      </sbb-checkbox-panel>
      <div slot="content">
        <sbb-checkbox-group orientation="vertical">
          <sbb-checkbox value="option-1" style="width: 100%;">
            Option one
            <span
              style="margin-inline-start: auto; color: light-dark(var(--sbb-color-granite), var(--sbb-color-smoke));"
            >
              <span class="sbb-text-m">CHF 0.00</span>
            </span>
          </sbb-checkbox>
          <sbb-checkbox value="option-2" style="width: 100%;">
            Option two
            <span
              style="margin-inline-start: auto; color: light-dark(var(--sbb-color-granite), var(--sbb-color-smoke));"
            >
              <span class="sbb-text-m">+ CHF 5.00</span>
            </span>
          </sbb-checkbox>
        </sbb-checkbox-group>
        <sbb-divider style="margin-block: var(--sbb-spacing-responsive-xxs);"></sbb-divider>
        <span style="color: light-dark(var(--sbb-color-granite), var(--sbb-color-smoke));">
          <div
            style="display: flex; align-items: center; gap: var(--sbb-spacing-fixed-1x); color: var(--sbb-color-2);"
          >
            1 x 0 x City Ticket incl. City Supplement City, Half-Fare Card${' '}
            <sbb-mini-button
              id="popover-trigger-2"
              icon-name="circle-information-small"
            ></sbb-mini-button>
          </div>
          <div>Valid: Thu., 03.11.2022 until Fri., 04.11.2022 05:00</div>
        </span>
        <sbb-popover trigger="popover-trigger-2" hover-trigger>
          <sbb-title level="2" visual-level="6" style="margin-block-start: 0"
            >Popover title.</sbb-title
          >
          <span class="sbb-text-s">Simple popover</span>
        </sbb-popover>
      </div>
    </sbb-selection-expansion-panel>
  </sbb-checkbox-group>
`;

const NestedRadioTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-radio-button-group orientation="vertical" horizontal-from="large" size=${size || nothing}>
    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel
        value="mainoption1"
        ?checked=${checkedInput}
        ?borderless=${borderless}
        color=${color}
      >
        Main Option 1
      </sbb-radio-button-panel>
      <sbb-radio-button-group
        orientation="vertical"
        value="suboption1"
        slot="content"
        size=${size || nothing}
      >
        <sbb-radio-button value="suboption1">Suboption 1</sbb-radio-button>
        <sbb-radio-button value="suboption2">Suboption 2</sbb-radio-button>
      </sbb-radio-button-group>
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-radio-button-panel
        value="mainoption2"
        ?disabled=${disabledInput}
        ?borderless=${borderless}
        color=${color}
      >
        Main Option 2
      </sbb-radio-button-panel>
      <sbb-radio-button-group orientation="vertical" value="suboption2" slot="content">
        <sbb-radio-button value="suboption1">Suboption 1</sbb-radio-button>
        <sbb-radio-button value="suboption2">Suboption 2</sbb-radio-button>
      </sbb-radio-button-group>
    </sbb-selection-expansion-panel>
  </sbb-radio-button-group>
`;

const NestedCheckboxTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => html`
  <sbb-checkbox-group orientation="vertical" horizontal-from="large" size=${size || nothing}>
    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel
        value="mainoption1"
        ?checked=${checkedInput}
        ?borderless=${borderless}
        color=${color}
      >
        Main Option 1
      </sbb-checkbox-panel>
      <sbb-checkbox-group orientation="vertical" slot="content">
        <sbb-checkbox value="suboption1">Suboption 1</sbb-checkbox>
        <sbb-checkbox value="suboption2">Suboption 2</sbb-checkbox>
      </sbb-checkbox-group>
    </sbb-selection-expansion-panel>

    <sbb-selection-expansion-panel ${sbbSpread(args)}>
      <sbb-checkbox-panel
        value="mainoption2"
        ?disabled=${disabledInput}
        ?borderless=${borderless}
        color=${color}
      >
        Main Option 2
      </sbb-checkbox-panel>
      <sbb-checkbox-group orientation="vertical" slot="content">
        <sbb-checkbox value="suboption1">Suboption 1</sbb-checkbox>
        <sbb-checkbox value="suboption2">Suboption 2</sbb-checkbox>
      </sbb-checkbox-group>
    </sbb-selection-expansion-panel>
  </sbb-checkbox-group>
`;

const WithCheckboxesErrorMessageTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => {
  const error: SbbErrorElement = document.createElement('sbb-error');
  error.setAttribute('slot', 'error');
  error.textContent = 'This is a required field.';

  return html`
    <sbb-checkbox-group
      orientation="vertical"
      horizontal-from="large"
      size=${size || nothing}
      @change=${(event: Event) => {
        const checkboxGroup = event.currentTarget as HTMLElement;
        const hasChecked = Array.from(checkboxGroup.querySelectorAll('sbb-checkbox')).some(
          (el) => el.checked,
        );
        if (hasChecked) {
          error.remove();
        } else {
          checkboxGroup.append(error);
        }
      }}
    >
      <sbb-selection-expansion-panel ${sbbSpread(args)}>
        <sbb-checkbox-panel ?checked=${checkedInput} ?borderless=${borderless} color=${color}>
          Value one ${suffixAndSubtext(size)} ${cardBadge()}
        </sbb-checkbox-panel>
        ${innerContent()}
      </sbb-selection-expansion-panel>

      <sbb-selection-expansion-panel ${sbbSpread(args)}>
        <sbb-checkbox-panel ?disabled=${disabledInput} ?borderless=${borderless} color=${color}>
          Value two ${suffixAndSubtext(size)} ${cardBadge()}
        </sbb-checkbox-panel>
        ${innerContent()}
      </sbb-selection-expansion-panel>

      <sbb-selection-expansion-panel ${sbbSpread(args)}>
        <sbb-checkbox-panel ?borderless=${borderless} color=${color}>
          Value three ${suffixAndSubtext(size)} ${cardBadge()}
        </sbb-checkbox-panel>
        ${innerContent()}
      </sbb-selection-expansion-panel>
      ${error}
    </sbb-checkbox-group>
  `;
};

const WithRadiosErrorMessageTemplate = ({
  checkedInput,
  disabledInput,
  size,
  borderless,
  color,
  ...args
}: Args): TemplateResult => {
  const error: SbbErrorElement = document.createElement('sbb-error');
  error.setAttribute('slot', 'error');
  error.textContent = 'This is a required field.';

  return html`
    <sbb-radio-button-group
      orientation="vertical"
      horizontal-from="large"
      size=${size || nothing}
      allow-empty-selection
      id="sbb-radio-group"
      @change=${(event: Event) => {
        const group = event.currentTarget as SbbRadioButtonGroupElement;
        if (group.value) {
          error.remove();
        } else {
          group.append(error);
        }
      }}
    >
      <sbb-selection-expansion-panel ${sbbSpread(args)}>
        <sbb-radio-button-panel
          value="Value one"
          ?checked=${checkedInput}
          ?borderless=${borderless}
          color=${color}
        >
          Value one ${suffixAndSubtext(size)} ${cardBadge()}
        </sbb-radio-button-panel>
        ${innerContent()}
      </sbb-selection-expansion-panel>

      <sbb-selection-expansion-panel ${sbbSpread(args)}>
        <sbb-radio-button-panel
          value="Value two"
          ?disabled=${disabledInput}
          ?borderless=${borderless}
          color=${color}
        >
          Value two ${suffixAndSubtext(size)} ${cardBadge()}
        </sbb-radio-button-panel>
        ${innerContent()}
      </sbb-selection-expansion-panel>

      <sbb-selection-expansion-panel ${sbbSpread(args)}>
        <sbb-radio-button-panel value="Value three" ?borderless=${borderless} color=${color}>
          Value three ${suffixAndSubtext(size)} ${cardBadge()}
        </sbb-radio-button-panel>
        ${innerContent()}
      </sbb-selection-expansion-panel>
      ${error}
    </sbb-radio-button-group>
  `;
};

export const WithCheckbox = meta.story({
  render: WithCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const WithRadioButton = meta.story({
  render: WithRadioButtonTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const WithCheckboxSizeS = meta.story({
  render: WithCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: size.options![1] },
});

export const WithRadioButtonSizeS = meta.story({
  render: WithRadioButtonTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: size.options![1] },
});

export const WithCheckboxChecked = meta.story({
  render: WithCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true },
});

export const WithRadioButtonChecked = meta.story({
  render: WithRadioButtonTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true },
});

export const WithCheckboxDisabled = meta.story({
  render: WithCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, disabledInput: true },
});

export const WithRadioButtonDisabled = meta.story({
  render: WithRadioButtonTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, disabledInput: true },
});

export const WithCheckboxCheckedDisabled = meta.story({
  render: WithCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, disabledInput: true },
});

export const WithRadioButtonCheckedDisabled = meta.story({
  render: WithRadioButtonTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, disabledInput: true },
});

export const WithCheckboxGroup = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, disabledInput: true },
});

export const WithRadioButtonGroup = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, disabledInput: true },
});

export const WithCheckboxGroupSizeS = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, disabledInput: true, size: size.options![1] },
});

export const WithRadioButtonGroupSizeS = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, disabledInput: true, size: size.options![1] },
});

export const WithCheckboxGroupForceOpen = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    'force-open': true,
    checkedInput: true,
    disabledInput: true,
  },
});

export const WithRadioButtonGroupForceOpen = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    'force-open': true,
    checkedInput: true,
    disabledInput: true,
  },
});

export const WithRadioButtonGroupAllowEmpty = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    allowEmptySelection: true,
    checkedInput: true,
    disabledInput: true,
  },
});

export const WithCheckboxGroupMilk = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    color: color.options![1],
    checkedInput: true,
    disabledInput: true,
  },
});

export const WithRadioButtonGroupMilk = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    color: color.options![1],
    checkedInput: true,
    disabledInput: true,
  },
});

export const WithCheckboxBorderless = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    checkedInput: true,
    disabledInput: true,
    borderless: true,
  },
});

export const WithRadioButtonBorderless = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    checkedInput: true,
    disabledInput: true,
    borderless: true,
  },
});

export const WithCheckboxGroupMilkBorderless = meta.story({
  render: WithCheckboxGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    color: color.options![1],
    checkedInput: true,
    disabledInput: true,
    borderless: true,
  },
});

export const WithRadioButtonGroupMilkBorderless = meta.story({
  render: WithRadioButtonGroupTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    color: color.options![1],
    checkedInput: true,
    disabledInput: true,
    borderless: true,
  },
});

export const WithCheckboxesErrorMessage = meta.story({
  render: WithCheckboxesErrorMessageTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    'force-open': true,
    disabledInput: true,
  },
});

export const WithRadiosErrorMessage = meta.story({
  render: WithRadiosErrorMessageTemplate,
  argTypes: basicArgTypes,
  args: {
    ...basicArgs,
    'force-open': true,
    disabledInput: true,
  },
});

export const TicketsOptionsExample = meta.story({
  render: TicketsOptionsExampleTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true },
});

export const NestedRadios = meta.story({
  render: NestedRadioTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true },
});

export const NestedCheckboxes = meta.story({
  render: NestedCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true },
});

export const NestedRadiosSizeS = meta.story({
  render: NestedRadioTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, size: size.options![1] },
});

export const NestedCheckboxesSizeS = meta.story({
  render: NestedCheckboxTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, checkedInput: true, size: size.options![1] },
});
