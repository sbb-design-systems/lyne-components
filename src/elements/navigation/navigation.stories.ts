import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import { SbbNavigationElement } from '../navigation.ts';

import readme from './readme.md?raw';

import '../button.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbNavigationElement.events.beforeopen,
        SbbNavigationElement.events.open,
        SbbNavigationElement.events.close,
        SbbNavigationElement.events.beforeclose,
      ],
    },
    docs: {
      // Setting the iFrame height ensures that the story has enough space when used in the docs section.
      story: { inline: false, iframeHeight: '600px' },
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Navigation',
});

const ariaLabel: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Accessibility',
  },
};

const accessibilityCloseLabel: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Accessibility',
  },
};

const basicArgTypes: ArgTypes = {
  'aria-label': ariaLabel,
  'accessibility-close-label': accessibilityCloseLabel,
};

const basicArgs: Args = {
  'aria-label': undefined,
  'accessibility-close-label': undefined,
};

const triggerButton = (id: string): TemplateResult => html`
  <sbb-secondary-button
    id=${id}
    size="l"
    icon-name="hamburger-menu-small"
    aria-label="trigger navigation"
    aria-haspopup="true"
  ></sbb-secondary-button>
`;

const navigationActionsL = (disabled?: boolean): TemplateResult => html`
  <sbb-navigation-button id="nav-1" ?disabled=${disabled}>Tickets & Offers</sbb-navigation-button>
  <sbb-navigation-button id="nav-2" class="sbb-active" aria-current="page" ?disabled=${disabled}
    >Vacations & Recreation</sbb-navigation-button
  >
  <sbb-navigation-button id="nav-3" ?disabled=${disabled}>Travel information</sbb-navigation-button>
  <sbb-navigation-link id="nav-4" href="https://www.sbb.ch/en/" ?disabled=${disabled}>
    Help & Contact
  </sbb-navigation-link>
`;

const navigationActionsS = (): TemplateResult => html`
  <sbb-navigation-button id="nav-5" aria-pressed="false">Deutsch</sbb-navigation-button>
  <sbb-navigation-button id="nav-6" aria-pressed="false">Français</sbb-navigation-button>
  <sbb-navigation-button id="nav-7" aria-pressed="true" class="sbb-active"
    >Italiano</sbb-navigation-button
  >
  <sbb-navigation-button id="nav-8" aria-pressed="false">English</sbb-navigation-button>
`;

const navigationList = (
  label: string,
  active?: boolean,
  disabled?: boolean,
): TemplateResult => html`
  <sbb-navigation-list label=${label}>
    <sbb-navigation-button>Label</sbb-navigation-button>
    <sbb-navigation-button ?disabled=${disabled}>Label</sbb-navigation-button>
    <sbb-navigation-link
      href="https://www.sbb.ch/en/"
      class=${active ? 'sbb-active' : nothing}
      aria-current=${active ? 'page' : nothing}
    >
      Label
    </sbb-navigation-link>
  </sbb-navigation-list>
`;

const actionLabels = (num: number): TemplateResult[] => {
  const labels: TemplateResult[] = [html`<sbb-navigation-button>Label</sbb-navigation-button>`];
  for (let i = 1; i <= num; i++) {
    labels.push(html`<sbb-navigation-button>Label</sbb-navigation-button>`);
  }
  return labels;
};

const DefaultTemplate = (args: Args): TemplateResult => html`
  ${triggerButton('navigation-trigger-1')}
  <sbb-navigation trigger="navigation-trigger-1" ${sbbSpread(args)}>
    <sbb-navigation-marker>${navigationActionsL()}</sbb-navigation-marker>
    <sbb-navigation-marker size="s">${navigationActionsS()}</sbb-navigation-marker>
  </sbb-navigation>
`;

const DisabledOptionsTemplate = (args: Args): TemplateResult => html`
  ${triggerButton('navigation-trigger-1')}
  <sbb-navigation trigger="navigation-trigger-1" ${sbbSpread(args)}>
    <sbb-navigation-marker>${navigationActionsL(true)}</sbb-navigation-marker>
    <sbb-navigation-marker size="s">${navigationActionsS()}</sbb-navigation-marker>
  </sbb-navigation>
`;

const LongContentTemplate = (args: Args): TemplateResult => html`
  ${triggerButton('navigation-trigger-1')}
  <sbb-navigation trigger="navigation-trigger-1" ${sbbSpread(args)}>
    <sbb-navigation-marker>${navigationActionsL()}</sbb-navigation-marker>
    <sbb-navigation-marker size="s">${actionLabels(20)}</sbb-navigation-marker>
  </sbb-navigation>
`;

const WithNavigationSectionTemplate = (args: Args): TemplateResult => html`
  ${triggerButton('navigation-trigger-1')}
  <sbb-navigation trigger="navigation-trigger-1" ${sbbSpread(args)}>
    <sbb-navigation-marker>${navigationActionsL()}</sbb-navigation-marker>
    <sbb-navigation-marker size="s">${navigationActionsS()}</sbb-navigation-marker>

    <sbb-navigation-section trigger="nav-1" title-content="Title one">
      ${navigationList('Label', false, true)} ${navigationList('Label')} ${navigationList('Label')}
      ${navigationList('Label')} ${navigationList('Label', false, true)} ${navigationList('Label')}
      <sbb-button style="width: fit-content"> All Tickets & Offers </sbb-button>
    </sbb-navigation-section>

    <sbb-navigation-section trigger="nav-2" title-content="Title two">
      ${navigationList('Label', true)} ${navigationList('Label', false, true)}
      ${navigationList('Label')} ${navigationList('Label')} ${navigationList('Label')}
      ${navigationList('Label')}
    </sbb-navigation-section>

    <sbb-navigation-section trigger="nav-3" title-content="Title three">
      ${navigationList('Label')} ${navigationList('Label')} ${navigationList('Label', false, true)}
      <sbb-secondary-button icon-name="circle-information-small" style="width: fit-content;">
        Travel Information
      </sbb-secondary-button>
    </sbb-navigation-section>
  </sbb-navigation>
`;

export const Default = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const LongContent = meta.story({
  render: LongContentTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const WithNavigationSection = meta.story({
  render: WithNavigationSectionTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const DisabledOptions = meta.story({
  render: DisabledOptionsTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});
