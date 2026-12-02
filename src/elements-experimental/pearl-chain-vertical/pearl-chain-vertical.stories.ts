import type { Args, ArgTypes } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';

import readme from './readme.md?raw';

import '@sbb-esta/lyne-elements/icon.js';
import '@sbb-esta/lyne-elements/timetable-occupancy.js';
import '../pearl-chain-vertical.ts';
import '../pearl-chain-vertical-item.ts';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'experimental/Pearl Chain Vertical',
});

const lineType: InputType = {
  options: ['dotted', 'standard', 'thin'],
  control: { type: 'select' },
};
const lineColor: InputType = {
  options: ['default', 'disruption', 'past', 'walk'],
  control: { type: 'select' },
};
const bulletType: InputType = {
  options: ['default', 'disruption', 'past', 'irrelevant', 'skipped'],
  control: { type: 'select' },
};
const bulletSize: InputType = {
  options: ['start-end', 'stop'],
  control: { type: 'select' },
};

const hideLine: InputType = {
  control: {
    type: 'boolean',
  },
};

const minHeight: InputType = {
  control: { type: 'number' },
};

const position: InputType = {
  control: { type: 'number' },
};

const disableAnimation: InputType = {
  control: {
    type: 'boolean',
  },
  table: {
    category: 'PearlChainVerticalItem',
  },
};

const defaultArgTypes: ArgTypes = {
  lineType,
  lineColor,
  bulletType,
  bulletSize,
  hideLine,
  minHeight,
  position,
  disableAnimation,
};

const defaultArgs: Args = {
  lineType: lineType.options![1],
  lineColor: lineColor.options![0],
  bulletType: bulletType.options![0],
  minHeight: 100,
  hideLine: false,
  bulletSize: bulletSize.options![0],
  position: 0,
  disableAnimation: false,
};

const Template = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args}
        ?disable-animation=${disableAnimation}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          slot for content
          <div>more</div>
          <div>more</div>
          <div>more</div>
          <div>more</div>
          <div>more</div>
        </div>
      </sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const TemplateWithoutContent = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args}
        ?disable-animation=${disableAnimation}
      ></sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const TemplateLeftSlot = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args}
        ?disable-animation=${disableAnimation}
      >
        <div slot="left" style="--sbb-pearl-chain-vertical-left-item-inline-end: 10px;">
          slot for content
        </div>
      </sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const TemplateTwoDots = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args}
        ?disable-animation=${disableAnimation}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          slot for content
          <div>more</div>
          <div>more</div>
          <div>more</div>
          <div>more</div>
          <div>more</div>
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'standard',
          lineColor: 'disruption',
          bulletType: 'disruption',
          minHeight: 100,
          hideLine: true,
          bulletSize: 'start-end',
          position: 0,
        }}
      ></sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const TemplateLeftSecondSlot = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args as any}
        ?disable-animation=${disableAnimation}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -8px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          slot for content
          <div>more</div>
          <div>more</div>
          <div>more</div>
          <div>more</div>
          <div>more</div>
        </div>
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -8px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          19:00
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'standard',
          lineColor: 'disruption',
          bulletType: 'disruption',
          minHeight: 100,
          hideLine: true,
          bulletSize: 'start-end',
          position: 0,
        }}
      >
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -8px; --sbb-pearl-chain-vertical-left-item-inline-end': 10px;"
        >
          20:00
        </div>
      </sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const connectionDetailTemplate = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args}
        ?disable-animation=${disableAnimation}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -8px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; justify-content: space-between;">
            <div>Station</div>
            <div>Pl. 12</div>
          </div>
          <div style="display: flex; flex-direction: row; justify-content: space-between;">
            <div>
              <sbb-icon role="img" name="train-small" aria-hidden="true"></sbb-icon
              ><sbb-icon role="img" name="ir-27" aria-hidden="true"></sbb-icon>
              <div>Direction Station</div>
            </div>
            <span>
              <sbb-timetable-occupancy
                first-class-occupancy="high"
                second-class-occupancy="high"
              ></sbb-timetable-occupancy>
            </span>
          </div>
        </div>
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -8px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          19:00
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'standard',
          lineColor: 'disruption',
          minHeight: 100,
          hideLine: true,
          bulletSize: 'stop',
          position: 0,
        }}
      >
        <div
          slot="right"
          style="
            --sbb-pearl-chain-vertical-right-item-block-start: -20px;
            --sbb-pearl-chain-vertical-right-item-inline-start: 10px;
            display: flex;
            flex-direction: row;
            justify-content: space-between;
          "
        >
          <div>Station</div>
          <div>Pl. 12</div>
        </div>
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -20px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          20:00
        </div>
      </sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const thirdLevelTemplate = ({ disableAnimation, ...args }: Args): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'thin',
          lineColor: 'past',
          minHeight: 39,
          hideLine: false,
          bulletSize: 'stop',
        }}
      >
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: 15px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          10:31
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        .pearlChainVerticalItemAttributes=${args}
        ?disable-animation=${disableAnimation}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; gap: 100px;">
            <div>Station</div>
            <div>Pl. 12</div>
          </div>
          <div style="padding-bottom: 5px; padding-top: 5px;">
            <span>
              <sbb-timetable-occupancy
                first-class-occupancy="high"
                second-class-occupancy="high"
              ></sbb-timetable-occupancy>
            </span>
          </div>
        </div>
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -10px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          <div class="sbb-text--bold">19:00</div>
          <div style="margin-top: 40px;">10:31</div>
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'standard',
          lineColor: 'default',
          minHeight: 89,
          hideLine: false,
          bulletType: 'default',
          bulletSize: 'stop',
        }}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; gap: 100px;">
            <div>Station</div>
            <div>Pl. 12</div>
          </div>
          <div style="padding-bottom: 5px; padding-top: 5px;">
            <span>
              <sbb-timetable-occupancy
                first-class-occupancy="high"
                second-class-occupancy="high"
              ></sbb-timetable-occupancy>
            </span>
          </div>
        </div>

        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -10px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          <div class="sbb-text--bold">19:00</div>
          <div style="margin-top: 40px;">10:31</div>
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'thin',
          lineColor: 'past',
          minHeight: 89,
          hideLine: false,
          bulletType: 'default',
          bulletSize: 'start-end',
        }}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; gap: 100px;">
            <div>Station</div>
            <div>Pl. 12</div>
          </div>
        </div>

        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -10px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          <div class="sbb-text--bold">19:00</div>
          <div style="margin-top: 40px;">10:31</div>
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'thin',
          lineColor: 'past',
          minHeight: 39,
          hideLine: false,
          bulletSize: 'stop',
          bulletType: 'irrelevant',
        }}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; gap: 100px;">
            <div>Station</div>
            <div>Pl. 12</div>
          </div>
        </div>
        <div
          slot="left"
          style="--sbb-pearl-chain-vertical-left-item-block-start: -10px; --sbb-pearl-chain-vertical-left-item-inline-end: 10px;"
        >
          <div class="sbb-text--bold">19:00</div>
        </div>
      </sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

const TimetableChange = (): TemplateResult => {
  return html`
    <sbb-pearl-chain-vertical>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'dotted',
          lineColor: 'walk',
          bulletType: 'thick',
          minHeight: 122,
          hideLine: false,
          bulletSize: 'stop',
          position: 0,
        }}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; gap: 100px;">
            <div>09:45</div>
            <div>Pl. 12</div>
          </div>
          <div style="padding-bottom: 5px;">
            <span style="font-size: 12px;">Footpath</span>
          </div>
          <div>
            <div
              style="display: flex; flex-direction: row; align-items: center; gap: 130px; font-size: 12px;"
            >
              <div style="display: flex; flex-direction: row; align-items: center;">
                <div>
                  <sbb-icon role="img" name="walk-small" aria-hidden="true"></sbb-icon>
                </div>
                <div>5'</div>
              </div>
              <div style="font-size: 12px;">150 m</div>
            </div>
          </div>
          <span style="font-size: 12px;">Departure</span>
        </div>
      </sbb-pearl-chain-vertical-item>
      <sbb-pearl-chain-vertical-item
        ?disable-animation=${disableAnimation}
        .pearlChainVerticalItemAttributes=${{
          lineType: 'dotted',
          lineColor: 'walk',
          bulletType: 'standard',
          minHeight: 100,
          hideLine: true,
          bulletSize: 'start-end',
          position: 0,
        }}
      >
        <div
          slot="right"
          style="--sbb-pearl-chain-vertical-right-item-block-start: -10px; --sbb-pearl-chain-vertical-right-item-inline-start: 10px;"
        >
          <div style="display: flex; flex-direction: row; gap: 100px;" class="sbb-text--bold">
            <div>09:45</div>
            <div>Pl. 12</div>
          </div>
        </div>
      </sbb-pearl-chain-vertical-item>
    </sbb-pearl-chain-vertical>
  `;
};

export const defaultPearlChainRightSlot = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});
export const defaultPearlChainWithoutContent = meta.story({
  render: TemplateWithoutContent,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});

export const defaultPearlChainLeftSlot = meta.story({
  render: TemplateLeftSlot,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    lineColor: 'disruption',
    bulletType: 'disruption',
    minHeight: 100,
  },
});
export const defaultPearlChainTwoDots = meta.story({
  render: TemplateTwoDots,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    lineColor: 'disruption',
    bulletType: 'disruption',
  },
});
export const defaultPearlChainLeftSecondSlot = meta.story({
  render: TemplateLeftSecondSlot,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});
export const charcoalPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    bulletType: 'thick',
  },
});
export const dottedPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    lineType: 'dotted',
    lineColor: 'disruption',
    bulletType: 'disruption',
    bulletSize: 'start-end',
  },
});
export const thinPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    lineType: 'thin',
    lineColor: 'disruption',
    bulletType: 'disruption',
    bulletSize: 'stop',
  },
});
export const thickBulletPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    bulletSize: 'stop',
  },
});
export const thinBulletPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    bulletType: 'irrelevant',
    bulletSize: 'stop',
  },
});
export const crossedBulletPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    bulletType: 'skipped',
    lineType: 'dotted',
    lineColor: 'disruption',
  },
});

export const positionPearlChain = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    position: 75,
  },
});

export const connectionDetail = meta.story({
  render: connectionDetailTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
  },
});

export const timetableConnection = meta.story({
  render: thirdLevelTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    minHeight: 89,
  },
});

export const timetableChange = meta.story({
  render: TimetableChange,
});
