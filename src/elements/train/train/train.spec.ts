import { assert, expect, fixture } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { EventSpy, waitForLitRender } from '../../core/testing.ts';
import type { SbbTrainFormationElement } from '../train-formation/train-formation.component.ts';

import { SbbTrainElement } from './train.component.ts';

import '../../train.ts';

describe(`sbb-train`, () => {
  let element: SbbTrainElement;

  it('should render', async () => {
    element = await fixture(html`<sbb-train></sbb-train>`);
    assert.instanceOf(element, SbbTrainElement);
  });

  it('should emit trainSlotChange', async () => {
    element = await fixture(html`
      <sbb-train>
        <sbb-train-wagon></sbb-train-wagon>
        <sbb-train-wagon></sbb-train-wagon>
        <sbb-train-wagon></sbb-train-wagon>
      </sbb-train>
    `);
    const trainSlotChangeSpy = new EventSpy('trainslotchange');

    element.querySelector('sbb-train-wagon')!.remove();
    await waitForLitRender(element);

    expect(trainSlotChangeSpy.count).to.be.equal(1);
  });

  it('should hide direction label element if not present', async () => {
    const element = await fixture(html`<sbb-train></sbb-train>`);

    expect(element.shadowRoot!.querySelector('.sbb-train__direction')).to.be.null;
  });

  it('should hide station element if not present', async () => {
    const element = await fixture(
      html`<sbb-train direction-label="Driving direction"></sbb-train>`,
    );

    expect(element.shadowRoot!.querySelector('.sbb-train__direction-station')).to.be.null;
  });

  describe('accessibility label', () => {
    it('should create aria label with no direction-label and no accessibility-label', async () => {
      const element = await fixture(html`<sbb-train></sbb-train>`);

      expect(
        element.shadowRoot!.querySelector('.sbb-screen-reader-only')!.textContent!.trim(),
      ).to.be.equal('Train.');
    });

    it('should create aria label with direction-label and no accessibility-label', async () => {
      const element = await fixture(
        html`<sbb-train direction-label="Direction of Travel"></sbb-train>`,
      );

      expect(
        element.shadowRoot!.querySelector('.sbb-screen-reader-only')!.textContent!.trim(),
      ).to.be.equal('Train.');
    });

    it('should create aria label with direction-label, station and no accessibility-label', async () => {
      const element = await fixture(
        html`<sbb-train direction-label="Direction of Travel" station="Bern"></sbb-train>`,
      );

      expect(
        element.shadowRoot!.querySelector('.sbb-screen-reader-only')!.textContent!.trim(),
      ).to.be.equal('Train, Direction of Travel Bern.');
    });

    it('should create aria label with direction-label, station and accessibility-label', async () => {
      const element = await fixture(
        html`<sbb-train
          direction-label="Direction of Travel"
          station="Bern"
          accessibility-label="Additional label"
        ></sbb-train>`,
      );

      expect(
        element.shadowRoot!.querySelector('.sbb-screen-reader-only')!.textContent!.trim(),
      ).to.be.equal('Train, Direction of Travel Bern, Additional label.');
    });
  });

  describe('lang propagation', () => {
    it('parent set, train unset', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="fr"><sbb-train></sbb-train></sbb-train-formation>
      `);
      const train = root.querySelector<SbbTrainElement>('sbb-train')!;
      expect(train.lang).to.equal('fr');
    });

    it('parent unset, train set', async () => {
      const root: SbbTrainFormationElement = await fixture(html`
        <sbb-train-formation><sbb-train lang="it"></sbb-train></sbb-train-formation>
      `);
      const train = root.querySelector<SbbTrainElement>('sbb-train')!;
      await waitForLitRender(root);
      expect(train.lang).to.equal('it');
    });

    it('parent set, train set', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="de"><sbb-train lang="it"></sbb-train></sbb-train-formation>
      `);
      const train = root.querySelector<SbbTrainElement>('sbb-train')!;
      expect(train.lang).to.equal('de');
    });

    it('releases the parent language when moved out of the formation', async () => {
      const root: SbbTrainFormationElement = await fixture(html`
        <sbb-train-formation lang="fr"><sbb-train lang="it"></sbb-train></sbb-train-formation>
      `);
      const train = root.querySelector<SbbTrainElement>('sbb-train')!;
      expect(train.lang).to.equal('fr');

      root.remove();
      document.body.append(root);
      expect(train.lang).to.equal('fr');

      document.body.append(train);
      await waitForLitRender(train);
      expect(train.lang).to.equal('it');
      train.remove();
      root.remove();
    });

    it('releases the parent language and restores each train language', async () => {
      const root: SbbTrainFormationElement = await fixture(html`
        <sbb-train-formation>
          <sbb-train lang="it"></sbb-train>
          <sbb-train></sbb-train>
        </sbb-train-formation>
      `);
      const [explicit, fallback] = root.querySelectorAll<SbbTrainElement>('sbb-train');
      const fallbackLanguage = fallback.lang;
      root.lang = 'fr';
      await waitForLitRender(root);
      expect(explicit.lang).to.equal('fr');
      expect(fallback.lang).to.equal('fr');

      root.removeAttribute('lang');
      await waitForLitRender(root);
      expect(explicit.lang).to.equal('it');
      expect(fallback.lang).to.equal(fallbackLanguage);
      expect(fallback.langOverride).to.be.undefined;
    });

    it('propagates an explicit parent lang even when the resolved lang stays unchanged', async () => {
      const originalDocumentLang = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'en');
      try {
        const root: SbbTrainFormationElement = await fixture(html`
          <sbb-train-formation><sbb-train lang="it"></sbb-train></sbb-train-formation>
        `);
        const train = root.querySelector<SbbTrainElement>('sbb-train')!;
        await waitForLitRender(root);

        // root has no override, so its resolved lang already is 'en' (document fallback);
        // explicitly setting it to the same resolved value must still propagate.
        expect(root.lang).to.equal('en');
        root.lang = 'en';
        await waitForLitRender(root);
        expect(train.lang).to.equal('en');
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
