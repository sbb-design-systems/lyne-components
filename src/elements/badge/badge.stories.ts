import type { Args, ArgTypes } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import '../header.ts';
import '../icon.ts';

import preview from '../../docs/config/preview.ts';

import readme from './readme.md?raw';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Badge',
});

const badgeContent: InputType = {
  control: {
    type: 'text',
  },
};

const badgePosition: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['before', 'after'],
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const defaultArgTypes: ArgTypes = {
  badgeContent,
  badgePosition,
  disabled,
};

const defaultArgs: Args = {
  badgeContent: '3',
  badgePosition: 'after',
  disabled: false,
};

const BadgeOnIconTemplate = ({
  badgeContent,
  badgePosition,
  disabled,
}: Args): TemplateResult => html`
  <sbb-icon
    sbb-badge=${badgeContent}
    sbb-badge-position=${badgePosition}
    ?sbb-badge-disabled=${disabled}
    name="controls-small"
  ></sbb-icon>
`;

const BadgeOnHeaderButtonTemplate = ({
  badgeContent,
  badgePosition,
  disabled,
}: Args): TemplateResult => html`
  <sbb-header-button>
    <sbb-icon
      slot="icon"
      sbb-badge=${badgeContent}
      sbb-badge-position=${badgePosition}
      ?sbb-badge-disabled=${disabled}
      name="user-small"
    ></sbb-icon>
    User menu
  </sbb-header-button>
`;

export const BadgeOnIcon = meta.story({
  render: BadgeOnIconTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const BadgeOnIconBefore = meta.story({
  render: BadgeOnIconTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, badgePosition: 'before' },
});

export const BadgeOnHeaderButton = meta.story({
  render: BadgeOnHeaderButtonTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
