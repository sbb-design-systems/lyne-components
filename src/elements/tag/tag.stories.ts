import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbTagElement, SbbTagGroupElement } from '../tag.ts';

import readme from './readme.md?raw';
import '../action-group.ts';
import '../button.ts';
import '../card.ts';
import '../tag.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: ['input', 'change'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Tag',
});

const updateAllTag = (event: Event): void => {
  const tagGroup = (event.currentTarget as SbbTagElement).closest<SbbTagGroupElement>(
    'sbb-tag-group',
  )!;
  tagGroup.querySelector<SbbTagElement>('.all')!.checked = Array.from(
    tagGroup.querySelectorAll<SbbTagElement>('sbb-tag:not(.all)'),
  ).every((e) => !e.checked);
};

const updateTags = (event: Event): void => {
  const allTag = event.currentTarget as SbbTagElement;
  Array.from(
    allTag
      .closest<SbbTagGroupElement>('sbb-tag-group')!
      .querySelectorAll<SbbTagElement>('sbb-tag:not(.all, [disabled])'),
  ).forEach((e) => (e.checked = !allTag.checked));
};

const tagChecked: InputType = {
  control: {
    type: 'boolean',
  },
};

const tagDisabledInteractive: InputType = {
  control: {
    type: 'boolean',
  },
};

const tagLabel: InputType = {
  control: {
    type: 'text',
  },
};

const tagIcon: InputType = {
  control: {
    type: 'text',
  },
};

const tagAmount: InputType = {
  control: {
    type: 'number',
  },
};

const multiple: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const value: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityLabel: InputType = {
  control: {
    type: 'text',
  },
};

const ariaLabel: InputType = {
  control: {
    type: 'text',
  },
};

const numberOfTagsInGroup: InputType = {
  control: {
    type: 'number',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm'] satisfies SbbTagElement['size'][],
};

const tagDefaultArgTypes: ArgTypes = {
  checked: tagChecked,
  disabled,
  'disabled-interactive': tagDisabledInteractive,
  label: tagLabel,
  value,
  'icon-name': tagIcon,
  amount: tagAmount,
  'aria-label': ariaLabel,
  size,
};

const tagDefaultArgs: Args = {
  checked: false,
  disabled: false,
  'disabled-interactive': false,
  label: 'Label',
  value: 'Value',
  'icon-name': undefined,
  amount: undefined,
  'aria-label': undefined,
  size: undefined,
};

const defaultArgTypes: ArgTypes = {
  multiple,
  disabled,
  value,
  'accessibility-label': accessibilityLabel,
  'aria-label': ariaLabel,
  numberOfTagsInGroup,
  size,
};

const defaultArgs: Args = {
  multiple: true,
  disabled: false,
  value: undefined,
  'accessibility-label': 'Select your desired filter',
  'aria-label': undefined,
  numberOfTagsInGroup: 8,
  size: undefined,
};

const TagTemplate = ({ label, ...args }: Args): TemplateResult =>
  html`<sbb-tag ${sbbSpread(args)}>${label}</sbb-tag>`;

const tagInGroupTemplate = (label: string, checked = false, name?: string): TemplateResult => html`
  <sbb-tag
    name="${name || nothing}"
    ?checked=${checked}
    value=${label}
    amount="123"
    icon-name="pie-small"
  >
    ${label}
  </sbb-tag>
`;

const TagGroupTemplate = ({ numberOfTagsInGroup, ...args }: Args): TemplateResult => html`
  <sbb-tag-group ${sbbSpread(args)}>
    ${repeat(new Array(numberOfTagsInGroup), (_e, i) =>
      tagInGroupTemplate(`Label ${i + 1}`, i === 0),
    )}
  </sbb-tag-group>
`;

const ExclusiveTagGroupTemplate = ({ numberOfTagsInGroup, ...args }: Args): TemplateResult => html`
  <sbb-tag-group ${sbbSpread(args)}>
    ${repeat(new Array(numberOfTagsInGroup), (_e, i) => tagInGroupTemplate(`Label ${i + 1}`))}
  </sbb-tag-group>
  <div style="margin-block-start: 1rem;">
    This sbb-tag-group behaves like a radio or a tab; when a tag is checked, the other become
    unchecked.
  </div>
`;

const AllChoiceTagGroupTemplate = ({ numberOfTagsInGroup, ...args }: Args): TemplateResult => html`
  <sbb-tag-group ${sbbSpread(args)}>
    <sbb-tag class="all" @change=${(ev: Event) => updateTags(ev)} value="All" checked>
      All
    </sbb-tag>
    ${repeat(
      new Array(numberOfTagsInGroup),
      (_e, i) => html`
        <sbb-tag @change=${(ev: Event) => updateAllTag(ev)} amount="123" value=${`Label ${i + 1}`}>
          Label ${i + 1}
        </sbb-tag>
      `,
    )}
  </sbb-tag-group>
  <div style="margin-block-start: 1rem;">
    This sbb-tag-group permits to select the 'All' option, or to select multiple values removing the
    'All' selection.
  </div>
`;

const TemplateWithForm = ({ numberOfTagsInGroup, ...args }: Args): TemplateResult => html`
  <form
    @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      const form = (e.target as HTMLFormElement)!;
      form.querySelector('#form-data')!.innerHTML = JSON.stringify(
        Object.fromEntries(new FormData(form)),
      );
    }}
  >
    <sbb-tag-group ${sbbSpread(args)} style="margin-block-end: 2rem;">
      ${repeat(new Array(numberOfTagsInGroup), (_e, i) =>
        tagInGroupTemplate(`Label ${i + 1}`, i <= 2, `tag${i + 1}`),
      )}
    </sbb-tag-group>

    <sbb-tag-group disabled> ${tagInGroupTemplate('Disabled tag', false)}</sbb-tag-group>

    <sbb-action-group style="margin-block: var(--sbb-spacing-responsive-s)">
      <sbb-secondary-button type="reset">Reset</sbb-secondary-button>
      <sbb-button type="submit">Submit</sbb-button>
    </sbb-action-group>
    <p class="sbb-text-s">Form-Data after click submit:</p>
    <sbb-card color="milk" id="form-data"></sbb-card>
  </form>
`;

export const Tag = meta.story({
  render: TagTemplate,
  argTypes: tagDefaultArgTypes,
  args: { ...tagDefaultArgs },
});

export const TagGroup = meta.story({
  render: TagGroupTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const TagGroupSizeS = meta.story({
  render: TagGroupTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const TagGroupSizeM = meta.story({
  render: TagGroupTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const Exclusive = meta.story({
  render: ExclusiveTagGroupTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    multiple: false,
  },
});

export const AllChoice = meta.story({
  render: AllChoiceTagGroupTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const WithForm = meta.story({
  render: TemplateWithForm,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
