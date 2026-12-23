import { assert, aTimeout, expect } from '@open-wc/testing';
import { setViewport } from '@web/test-runner-commands';
import { html } from 'lit/static-html.js';
import type { Context } from 'mocha';

import { fixture } from '../../core/testing/private.ts';
import { EventSpy, waitForImageReady, waitForLitRender } from '../../core/testing.ts';
import type { SbbOverlayElement } from '../../overlay/overlay.component.ts';
import type { SbbCarouselElement } from '../carousel/carousel.component.ts';
import type {
  SbbCarouselItemElement,
  SbbCarouselItemShowEvent,
} from '../carousel-item/carousel-item.component.ts';

import { SbbCarouselListElement } from './carousel-list.component.ts';

import '../../carousel.ts';
import '../../overlay.ts';

const imageUrl = import.meta.resolve('../../core/testing/assets/placeholder-image.png');

describe('sbb-carousel-list', () => {
  let element: SbbCarouselListElement;
  let first: SbbCarouselItemElement, second: SbbCarouselItemElement, third: SbbCarouselItemElement;
  let beforeShowSpy: EventSpy<SbbCarouselItemShowEvent>;
  let showSpy: EventSpy<SbbCarouselItemShowEvent>;

  describe('basic', () => {
    beforeEach(async () => {
      await setViewport({ width: 1200, height: 800 });

      const root = await fixture(html`
        <sbb-carousel>
          <sbb-carousel-list>
            <sbb-carousel-item id="first">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
            <sbb-carousel-item id="second">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
            <sbb-carousel-item id="third">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
          </sbb-carousel-list>
        </sbb-carousel>
      `);
      element = root.querySelector('sbb-carousel-list')!;
      first = element.querySelector('#first')!;
      second = element.querySelector('#second')!;
      third = element.querySelector('#third')!;
      beforeShowSpy = new EventSpy('beforeshow', element);
      showSpy = new EventSpy('show', element);

      await Promise.all(
        Array.from(element.querySelectorAll<HTMLImageElement>('img'), (el) =>
          waitForImageReady(el),
        ),
      );
    });

    it('renders', async () => {
      assert.instanceOf(element, SbbCarouselListElement);
    });

    it('get dimensions from the first item', async () => {
      const elementHeight = getComputedStyle(element)
        .getPropertyValue('--sbb-carousel-list-height')
        .replaceAll('px', '');
      expect(+elementHeight).to.be.equal(180);
      const elementWidth = getComputedStyle(element)
        .getPropertyValue('--sbb-carousel-list-width')
        .replaceAll('px', '');
      expect(+elementWidth).to.be.equal(320);
    });

    it('sets accessibility-label on items', async () => {
      expect(first.ariaLabel).to.be.equal('1 of 3');
      expect(second.ariaLabel).to.be.equal('2 of 3');
      expect(third.ariaLabel).to.be.equal('3 of 3');
    });

    it('updates generated labels when the language changes and preserves custom labels', async () => {
      second.ariaLabel = 'Custom label';
      element.lang = 'de';
      await waitForLitRender(element);

      expect(first.ariaLabel).to.equal('1 von 3');
      expect(second.ariaLabel).to.equal('Custom label');
      expect(third.ariaLabel).to.equal('3 von 3');

      first.ariaLabel = 'Changed label';
      second.ariaLabel = null;
      element.lang = 'fr';
      await waitForLitRender(element);

      expect(first.ariaLabel).to.equal('Changed label');
      expect(second.ariaLabel).to.equal('2 sur 3');
      expect(third.ariaLabel).to.equal('3 sur 3');
    });

    it('updates generated labels when items are added, reordered, and removed', async () => {
      second.ariaLabel = 'Custom label';
      const slot = element.shadowRoot!.querySelector('slot')!;
      const slotChanged = (): Promise<void> =>
        new Promise((resolve) =>
          slot.addEventListener('slotchange', () => resolve(), { once: true }),
        );

      const fourth = document.createElement('sbb-carousel-item');
      let changed = slotChanged();
      element.prepend(fourth);
      await changed;
      expect(fourth.ariaLabel).to.equal('1 of 4');
      expect(first.ariaLabel).to.equal('2 of 4');
      expect(second.ariaLabel).to.equal('Custom label');
      expect(third.ariaLabel).to.equal('4 of 4');

      changed = slotChanged();
      element.append(first);
      await changed;
      expect(first.ariaLabel).to.equal('4 of 4');
      expect(third.ariaLabel).to.equal('3 of 4');

      changed = slotChanged();
      fourth.remove();
      await changed;
      expect(first.ariaLabel).to.equal('3 of 3');
      expect(second.ariaLabel).to.equal('Custom label');
      expect(third.ariaLabel).to.equal('2 of 3');
    });

    it('updates generated labels when the document language changes', async () => {
      const originalLanguage = document.documentElement.lang;
      try {
        const languageChanged = new Promise<void>((resolve) =>
          element.addEventListener('languagechange', () => resolve(), { once: true }),
        );
        document.documentElement.lang = 'it';
        await languageChanged;
        expect(first.ariaLabel).to.equal('1 di 3');
        expect(third.ariaLabel).to.equal('3 di 3');
      } finally {
        document.documentElement.lang = originalLanguage;
      }
    });

    it('scroll events', async () => {
      await beforeShowSpy.calledTimes(1);
      expect(beforeShowSpy.count).to.be.equal(1);
      await showSpy.calledTimes(1);
      expect(showSpy.count).to.be.equal(1);

      // scroll to second image
      element.scrollBy({ left: 320 });
      await beforeShowSpy.calledTimes(2);
      expect(beforeShowSpy.count).to.be.equal(2);
      await showSpy.calledTimes(2);
      expect(showSpy.count).to.be.equal(2);

      // scroll to third image
      element.scrollBy({ left: 320 });
      await beforeShowSpy.calledTimes(3);
      expect(beforeShowSpy.count).to.be.equal(3);
      await showSpy.calledTimes(3);
      expect(showSpy.count).to.be.equal(3);

      // scroll back to second image
      element.scrollBy({ left: -320 });
      await beforeShowSpy.calledTimes(4);
      expect(beforeShowSpy.count).to.be.equal(4);
      await showSpy.calledTimes(4);
      expect(showSpy.count).to.be.equal(4);
    });

    it('preserves initial custom labels and updates generated labels moved between lists', async () => {
      const root = await fixture<HTMLDivElement>(html`
        <div>
          <sbb-carousel-list>
            <sbb-carousel-item aria-label="Custom label"></sbb-carousel-item>
            <sbb-carousel-item></sbb-carousel-item>
          </sbb-carousel-list>
          <sbb-carousel-list lang="de"></sbb-carousel-list>
        </div>
      `);
      const [source, destination] = root.querySelectorAll('sbb-carousel-list');
      const [custom, generated] = source.querySelectorAll('sbb-carousel-item');
      const slot = destination.shadowRoot!.querySelector('slot')!;
      const slotChanged = new Promise<void>((resolve) =>
        slot.addEventListener('slotchange', () => resolve(), { once: true }),
      );

      expect(custom.ariaLabel).to.equal('Custom label');
      expect(generated.ariaLabel).to.equal('2 of 2');
      destination.append(generated);
      await slotChanged;

      expect(generated.ariaLabel).to.equal('1 von 1');
      expect(custom.ariaLabel).to.equal('Custom label');
    });

    it('should handle disconnection', async function (this: Context) {
      // Flaky on WebKit
      this.retries(3);

      await showSpy.calledTimes(1);
      const carousel = element.parentElement! as SbbCarouselElement;

      element.remove();
      await waitForLitRender(element);

      carousel.appendChild(element);
      await waitForLitRender(element);

      // We need a timeout until the IntersectionObserver is living in Safari
      await aTimeout(30);

      // Scroll event should still be detected after reconnection
      element.scrollBy({ left: 320 });
      await beforeShowSpy.calledTimes(2);
      expect(beforeShowSpy.count).to.be.equal(2);
      await showSpy.calledTimes(2);
      expect(showSpy.count).to.be.equal(2);
    });
  });

  it('detects size when later becoming visible', async () => {
    const carousel = await fixture(html`
      <sbb-carousel style="display:none">
        <sbb-carousel-list>
          <sbb-carousel-item id="first">
            <img src=${imageUrl} alt="SBB image" height="180" width="320" />
          </sbb-carousel-item>
          <sbb-carousel-item id="second">
            <img src=${imageUrl} alt="SBB image" height="180" width="320" />
          </sbb-carousel-item>
          <sbb-carousel-item id="third">
            <img src=${imageUrl} alt="SBB image" height="180" width="320" />
          </sbb-carousel-item>
        </sbb-carousel-list>
      </sbb-carousel>
    `);

    element = carousel.querySelector('sbb-carousel-list')!;

    beforeShowSpy = new EventSpy('beforeshow', element);
    showSpy = new EventSpy('show', element);

    expect(getComputedStyle(element).getPropertyValue('height')).to.be.equal('auto');
    expect(getComputedStyle(element).getPropertyValue('--sbb-carousel-list-width')).to.be.equal('');

    carousel.style.display = 'block';

    await beforeShowSpy.calledTimes(1);
    expect(beforeShowSpy.count).to.be.equal(1);

    await showSpy.calledTimes(1);
    expect(showSpy.count).to.be.equal(1);

    expect(getComputedStyle(element).getPropertyValue('height')).to.be.equal('180px');
    expect(getComputedStyle(element).getPropertyValue('width')).to.be.equal('320px');
  });

  it('sends show and beforeshow events with customized dimension', async () => {
    const carousel = await fixture(html`
      <sbb-carousel style="width: 320px;height:180px">
        <sbb-carousel-list>
          <sbb-carousel-item id="first">
            <img src=${imageUrl} alt="SBB image" height="180" width="320" />
          </sbb-carousel-item>
          <sbb-carousel-item id="second">
            <img src=${imageUrl} alt="SBB image" height="180" width="320" />
          </sbb-carousel-item>
          <sbb-carousel-item id="third">
            <img src=${imageUrl} alt="SBB image" height="180" width="320" />
          </sbb-carousel-item>
        </sbb-carousel-list>
      </sbb-carousel>
    `);

    element = carousel.querySelector('sbb-carousel-list')!;

    beforeShowSpy = new EventSpy('beforeshow', element);
    showSpy = new EventSpy('show', element);

    await beforeShowSpy.calledTimes(1);
    expect(beforeShowSpy.count).to.be.equal(1);

    await showSpy.calledTimes(1);
    expect(showSpy.count).to.be.equal(1);

    expect(getComputedStyle(element).getPropertyValue('--sbb-carousel-list-width')).to.be.equal(
      '320px',
    );
    expect(getComputedStyle(element).getPropertyValue('height')).to.be.equal('180px');
    expect(getComputedStyle(element).getPropertyValue('width')).to.be.equal('320px');
  });

  it('detects size when later becoming visible in overlay', async () => {
    const overlay: SbbOverlayElement = await fixture(html`
      <sbb-overlay>
        <sbb-carousel>
          <sbb-carousel-list style="width:320px;height:180px">
            <sbb-carousel-item id="first">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
            <sbb-carousel-item id="second">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
            <sbb-carousel-item id="third">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
          </sbb-carousel-list>
        </sbb-carousel>
      </sbb-overlay>
    `);

    element = overlay.querySelector('sbb-carousel-list')!;

    beforeShowSpy = new EventSpy('beforeshow', element);
    showSpy = new EventSpy('show', element);

    overlay.open();
    await waitForLitRender(overlay);

    await beforeShowSpy.calledTimes(1);
    expect(beforeShowSpy.count).to.be.equal(1);

    await showSpy.calledTimes(1);
    expect(showSpy.count).to.be.equal(1);
  });

  it('detects size when later becoming visible in overlay with automatic dimension detection', async () => {
    const overlay: SbbOverlayElement = await fixture(html`
      <sbb-overlay>
        <sbb-carousel>
          <sbb-carousel-list>
            <sbb-carousel-item id="first">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
            <sbb-carousel-item id="second">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
            <sbb-carousel-item id="third">
              <img src=${imageUrl} alt="SBB image" height="180" width="320" />
            </sbb-carousel-item>
          </sbb-carousel-list>
        </sbb-carousel>
      </sbb-overlay>
    `);

    element = overlay.querySelector('sbb-carousel-list')!;

    beforeShowSpy = new EventSpy('beforeshow', element);
    showSpy = new EventSpy('show', element);

    expect(getComputedStyle(element).getPropertyValue('height')).to.be.equal('auto');
    expect(getComputedStyle(element).getPropertyValue('--sbb-carousel-list-width')).to.be.equal('');

    overlay.open();
    await waitForLitRender(overlay);

    await beforeShowSpy.calledTimes(1);
    expect(beforeShowSpy.count).to.be.equal(1);

    await showSpy.calledTimes(1);
    expect(showSpy.count).to.be.equal(1);

    expect(getComputedStyle(element).getPropertyValue('height')).to.be.equal('180px');
    expect(getComputedStyle(element).getPropertyValue('width')).to.be.equal('320px');
    expect(getComputedStyle(element).getPropertyValue('--sbb-carousel-list-height')).to.be.equal(
      '180px',
    );
    expect(getComputedStyle(element).getPropertyValue('--sbb-carousel-list-width')).to.be.equal(
      '320px',
    );
  });
});
