import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { fixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';

import { SbbTrainWagonButtonElement } from './train-wagon-button.component.ts';

import '../../train.ts';

describe(`sbb-train-wagon-button`, () => {
  let element: SbbTrainWagonButtonElement;

  it('renders', async () => {
    element = await fixture(html`<sbb-train-wagon-button></sbb-train-wagon-button>`);
    assert.instanceOf(element, SbbTrainWagonButtonElement);
  });

  describe('lang propagation', () => {
    it('parent set, wagon unset', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="fr">
          <sbb-train-wagon>
            <sbb-train-wagon-button></sbb-train-wagon-button>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonButtonElement>('sbb-train-wagon-button')!;
      expect(wagon.lang).to.equal('fr');
    });

    it('parent unset, wagon set', async () => {
      const root = await fixture(html`
        <sbb-train-formation>
          <sbb-train-wagon>
            <sbb-train-wagon-button lang="it"></sbb-train-wagon-button>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonButtonElement>('sbb-train-wagon-button')!;
      await waitForLitRender(root);
      expect(wagon.lang).to.equal('it');
    });

    it('parent set, wagon set', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="de">
          <sbb-train-wagon>
            <sbb-train-wagon-button lang="it"></sbb-train-wagon-button>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonButtonElement>('sbb-train-wagon-button')!;
      expect(wagon.lang).to.equal('de');
    });

    it('propagates an explicit parent lang even when the resolved lang stays unchanged', async () => {
      const originalDocumentLang = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'en');
      try {
        const root = await fixture(html`
          <sbb-train-formation>
            <sbb-train-wagon>
              <sbb-train-wagon-button lang="it"></sbb-train-wagon-button>
            </sbb-train-wagon>
          </sbb-train-formation>
        `);
        const wagon = root.querySelector<SbbTrainWagonButtonElement>('sbb-train-wagon-button')!;
        await waitForLitRender(root);

        // root has no override, so its resolved lang already is 'en' (document fallback);
        // explicitly setting it to the same resolved value must still propagate.
        expect(root.lang).to.equal('en');
        root.lang = 'en';
        await waitForLitRender(root);
        expect(wagon.lang).to.equal('en');
      } finally {
        if (originalDocumentLang === null) {
          document.documentElement.removeAttribute('lang');
        } else {
          document.documentElement.setAttribute('lang', originalDocumentLang);
        }
      }
    });
  });
});
