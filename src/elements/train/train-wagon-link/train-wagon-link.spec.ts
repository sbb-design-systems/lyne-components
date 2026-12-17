import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { fixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';

import { SbbTrainWagonLinkElement } from './train-wagon-link.component.ts';

import '../../train.ts';

describe(`sbb-train-wagon-link`, () => {
  let element: SbbTrainWagonLinkElement;

  it('renders', async () => {
    element = await fixture(html`<sbb-train-wagon-link href="#"></sbb-train-wagon-link>`);
    assert.instanceOf(element, SbbTrainWagonLinkElement);
  });

  describe('lang propagation', () => {
    it('parent set, wagon unset', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="fr">
          <sbb-train-wagon>
            <sbb-train-wagon-link href="#"></sbb-train-wagon-link>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
      expect(wagon.lang).to.equal('fr');
    });

    it('parent unset, wagon set', async () => {
      const root = await fixture(html`
        <sbb-train-formation>
          <sbb-train-wagon>
            <sbb-train-wagon-link href="#" lang="it"></sbb-train-wagon-link>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
      await waitForLitRender(root);
      expect(wagon.lang).to.equal('it');
    });

    it('parent set, wagon set', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="de">
          <sbb-train-wagon>
            <sbb-train-wagon-link href="#" lang="it"></sbb-train-wagon-link>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
      expect(wagon.lang).to.equal('de');
    });

    it('propagates an explicit parent lang even when the resolved lang stays unchanged', async () => {
      const originalDocumentLang = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'en');
      try {
        const root = await fixture(html`
          <sbb-train-formation>
            <sbb-train-wagon>
              <sbb-train-wagon-link href="#" lang="it"></sbb-train-wagon-link>
            </sbb-train-wagon>
          </sbb-train-formation>
        `);
        const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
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
