import { html } from 'lit';

import { describeViewports, visualDiffDefault } from '../core/testing/private.ts';
import { waitForLitRender } from '../core/testing.ts';

import '../tooltip.ts';
import '../button.ts';

const physicalSupportedPositions = [
  'top',
  'bottom',
  'left',
  'right',
  'top span-left',
  'top span-right',
  'bottom span-left',
  'bottom span-right',
  'left span-top',
  'left span-bottom',
  'right span-top',
  'right span-bottom',
];

// Note: if you add new logical supported positions, update also the 'rtlPositionMapping'
const logicalSupportedPositions = [
  'block-start',
  'block-end',
  'inline-start',
  'inline-end',
  'block-start span-inline-start',
  'block-start span-inline-end',
  'block-end span-inline-start',
  'block-end span-inline-end',
  'inline-start span-block-start',
  'inline-start span-block-end',
  'inline-end span-block-start',
  'inline-end span-block-end',
];

describe('sbb-tooltip', () => {
  const positions = [...physicalSupportedPositions, ...logicalSupportedPositions];

  describeViewports({ viewports: ['large'], viewportHeight: 250 }, () => {
    afterEach(async () => {
      document.documentElement.removeAttribute('dir');
    });

    for (const position of positions) {
      it(
        `position=${position} ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(html`
            <div style="padding-block: 6rem; padding-inline: 10rem">
              <sbb-button icon-name="pen-small" id="trigger" size="l">Button</sbb-button>
              <sbb-tooltip trigger="trigger" positions=${position}>
                I am a tooltip with a message
              </sbb-tooltip>
            </div>
          `);
          setup.withPostSetupAction(async () => {
            document.querySelector('sbb-tooltip')!.open();
            await waitForLitRender(setup.snapshotElement);
          });
        }),
      );
    }

    for (const position of logicalSupportedPositions) {
      it(
        `position=${position} rtl`,
        visualDiffDefault.with(async (setup) => {
          document.documentElement.dir = 'rtl';
          await setup.withFixture(html`
            <div style="padding-block: 5rem; padding-inline: 10rem">
              <sbb-button icon-name="pen-small" id="trigger" size="l">Button</sbb-button>
              <sbb-tooltip trigger="trigger" positions=${position}>
                I am a tooltip with a message
              </sbb-tooltip>
            </div>
          `);
          setup.withPostSetupAction(async () => {
            document.querySelector('sbb-tooltip')!.open();
          });
        }),
      );
    }

    it(
      `darkMode=true`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`
            <div style="padding-block: 5rem; padding-inline: 10rem">
              <sbb-button icon-name="pen-small" id="trigger" size="l">Button</sbb-button>
              <sbb-tooltip trigger="trigger">I am a tooltip with a message</sbb-tooltip>
            </div>
          `,
          { darkMode: true },
        );
        setup.withPostSetupAction(async () => {
          document.querySelector('sbb-tooltip')!.open();
          await waitForLitRender(setup.snapshotElement);
        });
      }),
    );
  });

  describeViewports({ viewports: ['zero'], viewportHeight: 250 }, () => {
    for (const darkMode of [false, true]) {
      describe(`darkMode=${darkMode}`, () => {
        it(
          'scrollable tooltip with long content',
          visualDiffDefault.with(async (setup) => {
            await setup.withFixture(
              html`
                <div style="display: grid; justify-items: center">
                  <sbb-button id="trigger">Ticket conditions</sbb-button>
                  <sbb-tooltip trigger="trigger" positions="block-end, block-start">
                    <p>
                      Your ticket is valid on the route and date shown in your booking. Keep the
                      ticket and any required discount card with you throughout the journey,
                      including when changing trains.
                    </p>
                    <p>
                      If you need to change your plans, check the fare conditions before departure.
                      Some tickets can be exchanged or refunded, while others are only valid on the
                      connection you selected when booking.
                    </p>
                    <p>
                      A seat reservation is separate from your ticket and is tied to a specific
                      train. If you change trains, check whether you need a new reservation for the
                      next part of your journey.
                    </p>
                    <p>
                      Check the timetable on the day of travel for changes to platforms or departure
                      times. Allow extra time for transfers at stations you do not know well.
                    </p>
                  </sbb-tooltip>
                </div>
              `,
              { minHeight: '100vh', darkMode },
            );
            setup.withPostSetupAction(async () => {
              setup.snapshotElement.querySelector('sbb-tooltip')!.open();
              await waitForLitRender(setup.snapshotElement);
            });
          }),
        );
      });
    }
  });
});
