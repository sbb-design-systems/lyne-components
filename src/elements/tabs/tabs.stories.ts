import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import {
  type SbbTabChangeEvent,
  SbbTabElement,
  SbbTabGroupElement,
  type SbbTabNavBarElement,
} from '../tabs.ts';

import readme from './readme.md?raw';

import '../card.ts';
import '../link.ts';
import '../title.ts';
import '../tabs.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [SbbTabGroupElement.events.tabchange, SbbTabElement.events.active],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Tabs',
});

const changeEventHandler = (event: SbbTabChangeEvent): void => {
  const evDetail = event;
  const card = document.getElementById('container')!;
  card.innerHTML = `
    The selected tab has index: ${evDetail.activeIndex} and label "${evDetail.activeTabLabel.textContent}";<br/>
    The previous tab has index: ${evDetail.previousIndex} with label "${evDetail.previousTabLabel?.textContent}"
  `;
};

const firstTabTitle = (label: string, args: Args): TemplateResult => html`
  <sbb-tab-label ${sbbSpread(args)}>${label}</sbb-tab-label>
`;

const tabPanelOne = (): TemplateResult => html`
  <sbb-tab>
    <article>
      Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
      elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis rhoncus
      urna neque viverra justo nec ultrices dui sapien eget mi proin sed libero enim sed faucibus
      turpis in eu mi bibendum neque egestas congue.
      <sbb-title level="5">Content heading</sbb-title>
      Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
      elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis rhoncus
      urna neque viverra justo nec.
    </article>
  </sbb-tab>
`;

const tabPanelTwo = (): TemplateResult => html`
  <sbb-tab>
    ${new Array(5).fill(null).map(
      () => html`
        <section>
          Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
          elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis
          rhoncus urna neque viverra justo nec.
          <sbb-block-link target="_blank" href="https://www.sbb.ch">Visit sbb.ch</sbb-block-link>
        </section>
      `,
    )}
  </sbb-tab>
`;

const tabPanelFour = (): TemplateResult => html`
  <sbb-tab>
    Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
    elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis rhoncus
    urna neque viverra justo nec ultrices dui sapien eget mi proin sed libero enim sed faucibus
    turpis in eu mi bibendum neque egestas congue.
  </sbb-tab>
`;

const DefaultTemplate = ({ size, label, ...args }: Args): TemplateResult => html`
  <sbb-card
    id="container"
    color="milk"
    style="margin-block-end: var(--sbb-spacing-fixed-8x)"
  ></sbb-card>
  <sbb-tab-group
    size=${size || nothing}
    initial-selected-index="0"
    @tabchange=${(e: SbbTabChangeEvent) => changeEventHandler(e)}
  >
    ${firstTabTitle(label, args)} ${tabPanelOne()}

    <sbb-tab-label>Tab title two</sbb-tab-label>
    ${tabPanelTwo()}

    <sbb-tab-label ?disabled=${true}>Tab title three</sbb-tab-label>
    <sbb-tab>I was disabled.</sbb-tab>

    <sbb-tab-label>Tab title four</sbb-tab-label>
    ${tabPanelFour()}
  </sbb-tab-group>
  <sbb-card color="milk" style="margin-block-start: var(--sbb-spacing-fixed-8x)"
    >Some content used to check the tabs height</sbb-card
  >
`;

const IconsAndNumbersTemplate = ({ size, label, ...args }: Args): TemplateResult => html`
  <sbb-tab-group size=${size || nothing} initial-selected-index="0">
    ${firstTabTitle(label, args)} ${tabPanelOne()}

    <sbb-tab-label amount=${args.amount} icon-name="swisspass-small"> Tab title two </sbb-tab-label>
    ${tabPanelTwo()}

    <sbb-tab-label ?disabled=${true} amount=${args.amount} icon-name="train-small">
      Tab title three
    </sbb-tab-label>
    <sbb-tab>I was disabled.</sbb-tab>

    <sbb-tab-label amount=${args.amount} icon-name="pie-small"> Tab title four </sbb-tab-label>
    ${tabPanelFour()}
  </sbb-tab-group>
`;

const NestedTemplate = ({ size, label, ...args }: Args): TemplateResult => html`
  <sbb-tab-group size=${size || nothing} initial-selected-index="0">
    ${firstTabTitle(label, args)}
    <sbb-tab>
      <sbb-tab-group size=${size || nothing} initial-selected-index="1">
        <sbb-tab-label level="2">Nested tab</sbb-tab-label>
        <sbb-tab>
          Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
          elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis
          rhoncus urna neque viverra justo nec ultrices dui sapien eget mi proin sed libero enim sed
          faucibus turpis in eu mi bibendum neque egestas congue.
        </sbb-tab>

        <sbb-tab-label level="2">Nested tab</sbb-tab-label>
        <sbb-tab>
          Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
          elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis
          rhoncus urna.
        </sbb-tab>
      </sbb-tab-group>
    </sbb-tab>

    <sbb-tab-label amount=${args.amount} icon-name="swisspass-small"> Tab title two </sbb-tab-label>
    ${tabPanelTwo()}

    <sbb-tab-label ?disabled=${true} amount=${args.amount} icon-name="train-small">
      Tab title three
    </sbb-tab-label>
    <sbb-tab>I was disabled.</sbb-tab>

    <sbb-tab-label amount=${args.amount} icon-name="pie-small"> Tab title four </sbb-tab-label>
    ${tabPanelFour()}
  </sbb-tab-group>
`;

const DynamicTemplate = ({ size, label, ...args }: Args): TemplateResult => html`
  <sbb-tab-group size=${size || nothing} initial-selected-index="0">
    <sbb-tab-label ${sbbSpread(args)}>${label}</sbb-tab-label>
    <sbb-tab
      @active=${() => {
        const tabContent = document.getElementById('dynamic');
        const article = document.createElement('article');
        article.innerHTML = `<p id="dynamic">Diam maecenas ultricies mi eget mauris pharetra et ultrices neque ornare aenean euismod
      elementum nisi quis eleifend quam adipiscing vitae proin sagittis nisl rhoncus mattis rhoncus
      urna neque viverra justo nec ultrices dui sapien eget mi proin sed libero enim sed faucibus
      turpis in eu mi bibendum neque egestas congue.</p>`;
        setTimeout(() => tabContent?.replaceWith(article), 3000);
      }}
    >
      <article id="dynamic">Loading...</article>
    </sbb-tab>

    <sbb-tab-label>Tab title two</sbb-tab-label>
    ${tabPanelTwo()}

    <sbb-tab-label ?disabled=${true}>Tab title three</sbb-tab-label>
    <sbb-tab>I was disabled.</sbb-tab>

    <sbb-tab-label>Tab title four</sbb-tab-label>
    ${tabPanelFour()}
  </sbb-tab-group>
  <sbb-card color="milk" style="margin-block-start: var(--sbb-spacing-fixed-8x)"
    >Some content used to check the tabs height</sbb-card
  >
`;

const FixedHeightTemplate = ({ size, label, ...args }: Args): TemplateResult => html`
  <sbb-tab-group fixed-height style="height: 400px;" size=${size || nothing}>
    ${firstTabTitle(label, args)} ${tabPanelOne()}

    <sbb-tab-label>Tab title two</sbb-tab-label>
    ${tabPanelTwo()}

    <sbb-tab-label ?disabled=${true}>Tab title three</sbb-tab-label>
    <sbb-tab>I was disabled.</sbb-tab>

    <sbb-tab-label>Tab title four</sbb-tab-label>
    ${tabPanelFour()}
  </sbb-tab-group>
`;

const label: InputType = {
  control: {
    type: 'text',
  },
  table: {
    category: 'Tab1',
  },
};

const iconName: InputType = {
  control: {
    type: 'select',
  },
  options: ['app-icon-small', 'train-small', 'swisspass-small', 'pie-small'],
  table: {
    category: 'Tab1',
  },
};

const amount: InputType = {
  control: {
    type: 'number',
  },
  table: {
    category: 'Tab1',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'l', 'xl'] satisfies SbbTabGroupElement['size'][],
};

const basicArgTypes: ArgTypes = {
  label,
  'icon-name': iconName,
  amount: amount,
  size: size,
};

const basicArgs: Args = {
  label: 'Tab label one',
  'icon-name': undefined,
  amount: undefined,
  size: undefined,
};

export const Default = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const NumbersAndIconsSizeXL = meta.story({
  render: IconsAndNumbersTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, amount: 16, 'icon-name': iconName.options![0], size: size.options![2] },
});

export const SizeM = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: size.options![1] },
});

export const SizeS = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: size.options![0] },
});

export const NestedTabGroups = meta.story({
  render: NestedTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, amount: 16, 'icon-name': iconName.options![1] },
});

export const TintedBackground = meta.story({
  render: IconsAndNumbersTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, amount: 16, 'icon-name': iconName.options![0] },
  parameters: {
    backgroundColor: () => 'var(--sbb-background-color-3)',
  },
});

export const ContentOnActiveEvent = meta.story({
  render: DynamicTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const FixedHeight = meta.story({
  render: FixedHeightTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
  parameters: {
    backgroundColor: () => 'var(--sbb-background-color-3)',
  },
});

// sbb-tab-label

const Template = ({ iconSlot, label, amountSlot, ...args }: Args): TemplateResult => html`
  <sbb-tab-label ${sbbSpread(args)}>
    ${iconSlot ? html`<sbb-icon slot="icon" name=${iconSlot}></sbb-icon>` : nothing} ${label}
    ${amountSlot ? html`<span slot="amount">${amountSlot}</span>` : nothing}
  </sbb-tab-label>
`;

const tabLabel: InputType = {
  control: {
    type: 'text',
  },
};

const tabIconName: InputType = {
  control: {
    type: 'select',
  },
  options: ['app-icon-small', 'train-small', 'swisspass-small', 'pie-small'],
};

const tabAmount: InputType = {
  control: {
    type: 'number',
  },
};

const amountSlot: InputType = {
  control: {
    type: 'number',
  },
};

const activeArg: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Tab State',
  },
};

const disabledArg: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'Tab State',
  },
};

const labelArgTypes: ArgTypes = {
  label: tabLabel,
  'icon-name': tabIconName,
  iconSlot: tabIconName,
  amount: tabAmount,
  amountSlot,
  active: activeArg,
  disabled: disabledArg,
};

const labelArgs: Args = {
  label: 'Tab title',
  'icon-name': tabIconName.options![0],
  iconSlot: undefined,
  amount: 123,
  amountSlot: undefined,
  active: false,
  disabled: false,
};

export const TabLabelDefault = meta.story({
  render: Template,
  argTypes: labelArgTypes,
  args: { ...labelArgs },
});

export const TabLabelActive = meta.story({
  render: Template,
  argTypes: labelArgTypes,
  args: { ...labelArgs, active: true },
});

export const TabLabelDisabled = meta.story({
  render: Template,
  argTypes: labelArgTypes,
  args: { ...labelArgs, disabled: true },
});

export const TabLabelSlottedIcon = meta.story({
  render: Template,
  argTypes: labelArgTypes,
  args: {
    ...labelArgs,
    'icon-name': undefined,
    iconSlot: 'train-small',
  },
});

export const TabLabelSlottedAmount = meta.story({
  render: Template,
  argTypes: labelArgTypes,
  args: { ...labelArgs, amount: undefined, amountSlot: 123 },
});

// sbb-tab-nav-bar

const navBarSize: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'l', 'xl'] satisfies SbbTabNavBarElement['size'][],
};

const defaultArgTypes: ArgTypes = {
  size: navBarSize,
};

const TabNavBarTemplate = (args: Args): TemplateResult => html`
  <sbb-tab-nav-bar ${sbbSpread(args)}>
    <a href="https://www.sbb.ch" class="sbb-active" aria-current="page">Nav item 1</a>
    <a href="https://www.sbb.ch">Nav item 2</a>
    <a class="sbb-disabled" aria-disabled="true" role="link">Nav item 3</a>
    <a href="https://www.sbb.ch">Nav item 4</a>
  </sbb-tab-nav-bar>
  <div>Content</div>
`;

const withIconTemplate = (args: Args): TemplateResult => html`
  <sbb-tab-nav-bar ${sbbSpread(args)}>
    <a href="https://www.sbb.ch" class="sbb-active" aria-current="page">
      <sbb-icon name="app-icon-small"></sbb-icon>
      Nav item 1
    </a>
    <a href="https://www.sbb.ch">
      <sbb-icon name="user-small"></sbb-icon>
      Nav item 2
    </a>
    <a class="sbb-disabled" aria-disabled="true" role="link">
      <sbb-icon name="circle-information-small"></sbb-icon>
      Nav item 3
    </a>
    <a href="https://www.sbb.ch">
      <sbb-icon name="pie-small"></sbb-icon>
      Nav item 4
    </a>
  </sbb-tab-nav-bar>
  <div>Content</div>
`;

const withAmountTemplate = (args: Args): TemplateResult => html`
  <sbb-tab-nav-bar ${sbbSpread(args)}>
    <a href="https://www.sbb.ch" class="sbb-active" aria-current="page">
      Nav item 1
      <p class="sbb-tab-amount">42 <span class="sbb-screen-reader-only">Items</span></p>
    </a>
    <a href="https://www.sbb.ch"
      >Nav item 2
      <p class="sbb-tab-amount">42 <span class="sbb-screen-reader-only">Items</span></p></a
    >
    <a class="sbb-disabled" aria-disabled="true" role="link">
      Nav item 3
      <p class="sbb-tab-amount">42 <span class="sbb-screen-reader-only">Items</span></p>
    </a>
    <a href="https://www.sbb.ch"
      >Nav item 4
      <p class="sbb-tab-amount">42 <span class="sbb-screen-reader-only">Items</span></p></a
    >
  </sbb-tab-nav-bar>
  <div>Content</div>
`;

export const TabNavBarDefault = meta.story({
  render: TabNavBarTemplate,
  argTypes: defaultArgTypes,
});

export const TabNavBarWithIcon = meta.story({
  render: withIconTemplate,
  argTypes: defaultArgTypes,
});

export const TabNavBarWithAmount = meta.story({
  render: withAmountTemplate,
  argTypes: defaultArgTypes,
});
