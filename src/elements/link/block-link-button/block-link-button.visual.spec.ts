import { html, nothing } from 'lit';

import {
  describeEach,
  describeViewports,
  visualDiffDefault,
  visualDiffStandardStates,
} from '../../core/testing/private.ts';
import type { SbbBlockLinkButtonElement } from '../../link.ts';

import '../../link.ts';

describe(`sbb-block-link-button`, () => {
  const cases = {
    negative: [false, true],
    active: [false, true],
    emulateMedia: [
      { forcedColors: false, darkMode: false },
      { forcedColors: true, darkMode: false },
      { forcedColors: false, darkMode: true },
    ],
  };

  const iconState = {
    iconPlacement: ['start', 'end'],
    slotted: [false, true],
  };

  describeViewports({ viewports: ['zero', 'large'] }, () => {
    for (const size of [null, 'xs', 's', 'm'] satisfies SbbBlockLinkButtonElement['size'][]) {
      it(
        `size=${size} ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(
            html`<sbb-block-link-button size=${size || nothing}
              >Travelcards & tickets</sbb-block-link-button
            >`,
          );
        }),
      );

      it(
        `CSS class size=${size} ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(
            html`<button class=${size ? `sbb-block-link-${size}` : 'sbb-block-link'}>
              Travelcards & tickets
            </button>`,
          );
        }),
      );
    }
  });

  describeViewports({ viewports: ['zero'] }, () => {
    describeEach(cases, ({ negative, active, emulateMedia: { darkMode, forcedColors } }) => {
      const wrapperStyles = {
        backgroundColor: negative ? 'var(--sbb-background-color-1-negative)' : undefined,
        forcedColors,
        darkMode,
      };

      for (const state of visualDiffStandardStates) {
        it(
          state.name,
          state.with(async (setup) => {
            await setup.withFixture(
              html`<sbb-block-link-button
                ?negative=${negative}
                class=${active ? 'sbb-active' : nothing}
              >
                Travelcards & tickets
              </sbb-block-link-button>`,
              wrapperStyles,
            );
          }),
        );

        it(
          `CSS class ${state.name}`,
          state.with(async (setup) => {
            await setup.withFixture(
              html`<button
                class="sbb-block-link ${negative ? 'sbb-negative' : nothing} ${active ? 'sbb-active' : nothing}"
              >
                Travelcards & tickets
              </button>`,
              wrapperStyles,
            );
            setup.withStateElement(setup.snapshotElement.querySelector('button')!);
          }),
        );
      }
    });

    describeEach(iconState, ({ iconPlacement, slotted }) => {
      it(
        visualDiffDefault.name,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(html`
            <sbb-block-link-button
              icon-name=${slotted ? nothing : 'chevron-small-right-small'}
              icon-placement=${iconPlacement}
            >
              ${
                slotted
                  ? html`<sbb-icon slot="icon" name="chevron-small-left-small"></sbb-icon>`
                  : nothing
              }
              Travelcards & tickets
            </sbb-block-link-button>
          `);
        }),
      );
    });

    for (const iconPlacement of ['start', 'end']) {
      it(
        `iconPlacement=${iconPlacement} CSS class ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          const icon = html`<sbb-icon name="chevron-small-right-small"></sbb-icon>`;
          await setup.withFixture(
            html`<button class="sbb-block-link">
              ${iconPlacement === 'start' ? icon : nothing} Travelcards & tickets
              ${iconPlacement === 'end' ? icon : nothing}
            </button>`,
          );
        }),
      );
    }

    it(
      `width=fixed ${visualDiffDefault.name}`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`<sbb-block-link-button icon-name="chevron-small-right-small" style="width: 200px;">
            A lot of link text to show what happens if there is not enough space.
          </sbb-block-link-button>`,
        );
      }),
    );

    it(
      `CSS class disabled`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`<button class="sbb-block-link" disabled>
            Travelcards & tickets
            <sbb-icon name="chevron-small-right-small"></sbb-icon>
          </button>`,
        );
      }),
    );

    it(
      `CSS class disabledInteractive`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`<button class="sbb-block-link sbb-disabled-interactive">
            Travelcards & tickets
            <sbb-icon name="chevron-small-right-small"></sbb-icon>
          </button>`,
        );
      }),
    );
  });
});
