import { html, nothing } from 'lit';

import {
  describeEach,
  describeViewports,
  visualDiffDefault,
  visualDiffStandardStates,
} from '../../core/testing/private.ts';
import type { SbbBlockLinkElement } from '../../link.ts';

import '../../link.ts';

describe(`sbb-block-link`, () => {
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
    for (const size of [null, 'xs', 's', 'm'] satisfies SbbBlockLinkElement['size'][]) {
      it(
        `size=${size} ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(
            html`<sbb-block-link href="#" size=${size || nothing}
              >Travelcards & tickets</sbb-block-link
            >`,
          );
        }),
      );

      it(
        `CSS class size=${size} ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(
            html`<a href="#" class=${size ? `sbb-block-link-${size}` : 'sbb-block-link'}>
              Travelcards & tickets
            </a>`,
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
              html`<sbb-block-link
                href="#"
                ?negative=${negative}
                class=${active ? 'sbb-active' : nothing}
              >
                Travelcards & tickets
              </sbb-block-link>`,
              wrapperStyles,
            );
          }),
        );

        it(
          `CSS class ${state.name}`,
          state.with(async (setup) => {
            await setup.withFixture(
              html`<a
                href="#"
                class="sbb-block-link ${negative ? 'sbb-negative' : nothing} ${active ? 'sbb-active' : nothing}"
              >
                Travelcards & tickets
              </a>`,
              wrapperStyles,
            );
            setup.withStateElement(setup.snapshotElement.querySelector('a')!);
          }),
        );
      }
    });

    describeEach(iconState, ({ iconPlacement, slotted }) => {
      it(
        visualDiffDefault.name,
        visualDiffDefault.with(async (setup) => {
          await setup.withFixture(html`
            <sbb-block-link
              href="#"
              icon-name=${slotted ? nothing : 'chevron-small-right-small'}
              icon-placement=${iconPlacement}
            >
              ${
                slotted
                  ? html`<sbb-icon slot="icon" name="chevron-small-left-small"></sbb-icon>`
                  : nothing
              }
              Travelcards & tickets
            </sbb-block-link>
          `);
        }),
      );
    });

    for (const iconPlacement of ['start', 'end']) {
      it(
        `CSS class iconPlacement=${iconPlacement} ${visualDiffDefault.name}`,
        visualDiffDefault.with(async (setup) => {
          const icon = html`<sbb-icon name="chevron-small-right-small"></sbb-icon>`;
          await setup.withFixture(
            html`<a href="#" class="sbb-block-link">
              ${iconPlacement === 'start' ? icon : nothing} Travelcards & tickets
              ${iconPlacement === 'end' ? icon : nothing}
            </a>`,
          );
        }),
      );
    }

    it(
      `width=fixed ${visualDiffDefault.name}`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`<sbb-block-link href="#" icon-name="chevron-small-right-small" style="width: 200px;">
            A lot of link text to show what happens if there is not enough space.
          </sbb-block-link>`,
        );
      }),
    );

    it(
      `CSS class width=fixed ${visualDiffDefault.name}`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`<a href="#" class="sbb-block-link" style="width: 200px;">
            A lot of link text to show what happens if there is not enough space.
            <sbb-icon name="chevron-small-right-small"></sbb-icon>
          </a>`,
        );
      }),
    );

    it(
      `overflow-compatibility`,
      visualDiffDefault.with(async (setup) => {
        await setup.withFixture(
          html`<div style="overflow: auto; width: 150px">
            <p>content</p>
            <sbb-block-link href="#" icon-name="chevron-small-right-small">
              Travelcards
            </sbb-block-link>
          </div>`,
          {},
        );
      }),
    );
  });
});
