import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbCheckboxPanelElement } from '../checkbox-panel.ts';

import '../button.ts';
import '../card.ts';
import '../icon.ts';
import '../checkbox-panel.ts';

import readme from './readme.md?raw';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: ['change', 'input'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Checkbox Panel',
});

const checked: InputType = {
  control: {
    type: 'boolean',
  },
};

const indeterminate: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const label: InputType = {
  control: {
    type: 'text',
  },
};

const value: InputType = {
  control: {
    type: 'text',
  },
};

const name: InputType = {
  control: {
    type: 'text',
  },
};

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['white', 'milk'],
};

const borderless: InputType = {
  control: {
    type: 'boolean',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xs', 's', 'm'] satisfies SbbCheckboxPanelElement['size'][],
};

const ariaLabel: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = {
  checked,
  indeterminate,
  disabled,
  label,
  value,
  name,
  'aria-label': ariaLabel,
  color,
  borderless,
  size,
};

const defaultArgs: Args = {
  checked: false,
  indeterminate: false,
  disabled: false,
  label: 'Label',
  value: 'Value',
  name: 'name',
  'aria-label': undefined,
  color: color.options![0],
  borderless: false,
  size: undefined,
};

const cardBadge = (): TemplateResult =>
  html`<sbb-card-badge aria-label="Special offer">%</sbb-card-badge>`;

const Template = ({ label, checked, ...args }: Args): TemplateResult =>
  html`<sbb-checkbox-panel .checked=${checked} ?checked=${checked} ${sbbSpread(args)}>
    ${label}
    <span slot="subtext">Subtext</span>
    <span slot="suffix" style="margin-inline-start: auto; display:flex; align-items:center;">
      <sbb-icon
        name="diamond-small"
        style="margin-inline: var(--sbb-spacing-fixed-2x);"
        role="img"
        aria-hidden="true"
      ></sbb-icon>
      <span class="${args['size'] ? `sbb-text-${args['size']}` : 'sbb-text-m'} sbb-text--bold">
        CHF 40.00
      </span>
    </span>
    ${cardBadge()}
  </sbb-checkbox-panel>`;

const TemplateWithForm = (args: Args): TemplateResult => html`
  <form
    @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      const form = (e.target as HTMLFormElement)!;
      form.querySelector('#form-data')!.innerHTML = JSON.stringify(
        Object.fromEntries(new FormData(form)),
      );
    }}
  >
    <fieldset>
      <legend class="sbb-text-s">&nbsp;fieldset&nbsp;</legend>
      ${Template(args)}
    </fieldset>

    <fieldset disabled>
      <legend class="sbb-text-s">&nbsp;disabled fieldset&nbsp;</legend>
      ${Template({ ...args, name: 'disabled' })}
    </fieldset>
    <div style="margin-block: var(--sbb-spacing-responsive-s)">
      <sbb-secondary-button type="reset">Reset</sbb-secondary-button>
      <sbb-button type="submit">Submit</sbb-button>
    </div>
    <p class="sbb-text-s">Form-Data after click submit:</p>
    <sbb-card color="milk" id="form-data"></sbb-card>
  </form>
`;

export const DefaultUnchecked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const DefaultChecked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, checked: true },
});
export const DefaultIndeterminate = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, indeterminate: true },
});

export const SizeS = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const Milk = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, color: color.options![1] },
});

export const disabledChecked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true, checked: true },
});
export const disabledUnchecked = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});
export const disabledIndeterminate = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true, indeterminate: true },
});

export const withForm = meta.story({
  render: TemplateWithForm,
  argTypes: defaultArgTypes,
  args: defaultArgs,
});
