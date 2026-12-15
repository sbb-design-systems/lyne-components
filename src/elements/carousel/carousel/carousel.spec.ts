import { assert, expect } from '@open-wc/testing';
import { setViewport } from '@web/test-runner-commands';
import { html } from 'lit/static-html.js';

import type { SbbMiniButtonElement } from '../../button.ts';
import { fixture } from '../../core/testing/private.ts';
import { EventSpy, waitForImageReady, waitForLitRender } from '../../core/testing.ts';
import type { SbbCompactPaginatorElement } from '../../paginator.ts';
import type { SbbCarouselItemShowEvent } from '../carousel-item/carousel-item.component.ts';

import { SbbCarouselElement } from './carousel.component.ts';

import '../../carousel.ts';
import '../../paginator.ts';

const imageUrl = import.meta.resolve('../../core/testing/assets/placeholder-image.png');

describe('sbb-carousel', () => {
  let element: SbbCarouselElement;
  let beforeShowSpy: EventSpy<SbbCarouselItemShowEvent>;
  let showSpy: EventSpy<SbbCarouselItemShowEvent>;
  let paginator: SbbCompactPaginatorElement;

  beforeEach(async () => {
    element = await fixture(html`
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

    await Promise.all(
      Array.from(element.querySelectorAll<HTMLImageElement>('img'), (el) => waitForImageReady(el)),
    );

    beforeShowSpy = new EventSpy('beforeshow', element);
    showSpy = new EventSpy('show', element);
    element.appendChild(document.createElement('sbb-compact-paginator'));
    paginator = element.querySelector('sbb-compact-paginator')!;
  });

  it('renders', async () => {
    assert.instanceOf(element, SbbCarouselElement);
  });

  it('paginator should be configured', async () => {
    const paginator: SbbCompactPaginatorElement = element.querySelector('sbb-compact-paginator')!;
    expect(paginator).is.not.null;
    expect(paginator.pageSize).is.equal(1);
    expect(paginator.length).is.equal(3);
  });

  it('paginator should trigger a scroll', async () => {
    await setViewport({ width: 1200, height: 800 });
    await beforeShowSpy.calledTimes(1);
    expect(beforeShowSpy.count).to.be.equal(1);
    await showSpy.calledTimes(1);
    expect(showSpy.count).to.be.equal(1);

    expect(paginator).is.not.null;
    const goToPrev: SbbMiniButtonElement = paginator.shadowRoot!.querySelector(
      '#sbb-paginator-prev-page',
    )!;
    const goToNext: SbbMiniButtonElement = paginator.shadowRoot!.querySelector(
      '#sbb-paginator-next-page',
    )!;

    await goToNext.click();

    await beforeShowSpy.calledTimes(2);
    expect(beforeShowSpy.count).to.be.equal(2);
    await showSpy.calledTimes(2);
    expect(showSpy.count).to.be.equal(2);

    await goToNext.click();
    await beforeShowSpy.calledTimes(3);
    expect(beforeShowSpy.count).to.be.equal(3);
    await showSpy.calledTimes(3);
    expect(showSpy.count).to.be.equal(3);

    await goToPrev.click();
    await beforeShowSpy.calledTimes(4);
    expect(beforeShowSpy.count).to.be.equal(4);
    await showSpy.calledTimes(4);
    expect(showSpy.count).to.be.equal(4);
  });

  it('paginator should trigger a scroll after DOM re-connection', async () => {
    const parent = element.parentElement!;

    await setViewport({ width: 1200, height: 800 });

    await beforeShowSpy.calledTimes(1);
    await showSpy.calledTimes(1);

    element.remove();
    await waitForLitRender(element);
    parent.appendChild(element);
    await waitForLitRender(element);

    await beforeShowSpy.calledTimes(2);
    await showSpy.calledTimes(2);

    const goToNext: SbbMiniButtonElement = paginator.shadowRoot!.querySelector(
      '#sbb-paginator-next-page',
    )!;

    await goToNext.click();

    await beforeShowSpy.calledTimes(3);
    expect(beforeShowSpy.count).to.be.equal(3);
    await showSpy.calledTimes(3);
    expect(showSpy.count).to.be.equal(3);
  });

  it('paginator should trigger a scroll with offset container', async () => {
    const goToNext: SbbMiniButtonElement = paginator.shadowRoot!.querySelector(
      '#sbb-paginator-next-page',
    )!;

    await setViewport({ width: 1200, height: 800 });
    element.style.marginLeft = '500px';
    await showSpy.calledTimes(1);

    await goToNext.click();
    await showSpy.calledTimes(2);

    await goToNext.click();
    await showSpy.calledTimes(3);
    expect(showSpy.count).to.be.equal(3);
  });

  it('paginator should be updated after scrolling', async () => {
    const carouselList = element.querySelector('sbb-carousel-list')!;

    await setViewport({ width: 1200, height: 800 });

    await beforeShowSpy.calledTimes(1);
    await showSpy.calledTimes(1);

    // scroll to second image
    carouselList.scrollBy({ left: 320 });
    await beforeShowSpy.calledTimes(2);
    expect(beforeShowSpy.count).to.be.equal(2);
    await showSpy.calledTimes(2);
    expect(showSpy.count).to.be.equal(2);

    expect(paginator.pageIndex).to.be.equal(1);

    // scroll to second image
    carouselList.scrollBy({ left: 320 });
    await beforeShowSpy.calledTimes(3);
    expect(beforeShowSpy.count).to.be.equal(3);
    await showSpy.calledTimes(3);
    expect(showSpy.count).to.be.equal(3);

    expect(paginator.pageIndex).to.be.equal(2);
  });

  it('paginator should be updated after scrolling after DOM re-connection', async () => {
    const carouselList = element.querySelector('sbb-carousel-list')!;
    const parent = element.parentElement!;

    await setViewport({ width: 1200, height: 800 });

    await beforeShowSpy.calledTimes(1);
    await showSpy.calledTimes(1);

    element.remove();
    await waitForLitRender(element);
    parent.appendChild(element);
    await waitForLitRender(element);

    await beforeShowSpy.calledTimes(2);
    await showSpy.calledTimes(2);

    // scroll to second image
    carouselList.scrollBy({ left: 320 });
    await beforeShowSpy.calledTimes(3);
    expect(beforeShowSpy.count).to.be.equal(3);
    await showSpy.calledTimes(3);
    expect(showSpy.count).to.be.equal(3);
    expect(paginator.pageIndex).to.be.equal(1);
  });

  describe('lang propagation', () => {
    it('parent set, paginator unset', async () => {
      element.lang = 'fr';
      await waitForLitRender(element);
      expect(paginator.lang).to.equal('fr');
    });

    it('parent unset, paginator set', async () => {
      paginator.lang = 'it';
      await waitForLitRender(paginator);
      // Trigger a parent re-render unrelated to lang
      element.shadow = true;
      await waitForLitRender(element);
      expect(paginator.lang).to.equal('it');
    });

    it('parent set, paginator set', async () => {
      paginator.lang = 'it';
      await waitForLitRender(paginator);
      element.lang = 'de';
      await waitForLitRender(element);
      expect(paginator.lang).to.equal('de');
    });

    it('restores the paginator language and labels when the carousel override is removed', async () => {
      paginator.lang = 'en';
      await waitForLitRender(paginator);
      element.lang = 'fr';
      await waitForLitRender(element);
      expect(paginator.lang).to.equal('fr');
      element.removeAttribute('lang');
      await waitForLitRender(element);
      expect(paginator.lang).to.equal('en');
      expect(paginator.accessibilityNextPageLabel).to.equal('Next slide');
    });

    it('releases the carousel language for a paginator without its own override', async () => {
      const fallbackLanguage = paginator.lang;
      element.lang = 'fr';
      await waitForLitRender(element);
      element.removeAttribute('lang');
      await waitForLitRender(element);
      expect(paginator.lang).to.equal(fallbackLanguage);
      expect(paginator.hasAttribute('lang')).to.be.false;
    });

    it('releases the carousel language when the paginator is removed', async () => {
      const fallbackLanguage = paginator.lang;
      element.lang = 'fr';
      await waitForLitRender(element);
      expect(paginator.lang).to.equal('fr');

      const slot = element.shadowRoot!.querySelector('slot')!;
      const slotChanged = new Promise<void>((resolve) =>
        slot.addEventListener('slotchange', () => resolve(), { once: true }),
      );
      paginator.remove();
      await slotChanged;
      expect(paginator.lang).to.equal(fallbackLanguage);
    });

    it('defers paginator language sync until the paginator is upgraded', async () => {
      const setInheritedLanguage = paginator.setInheritedLanguage;
      let reads = 0;
      // Simulate a paginator which is not upgraded on the first sync attempt.
      Object.defineProperty(paginator, 'setInheritedLanguage', {
        configurable: true,
        get: () => (reads++ === 0 ? undefined : setInheritedLanguage),
      });
      try {
        element.lang = 'fr';
        await waitForLitRender(element);
        await customElements.whenDefined('sbb-compact-paginator');
        await waitForLitRender(paginator);
        expect(reads).to.be.greaterThan(1);
        expect(paginator.lang).to.equal('fr');
      } finally {
        delete (paginator as Partial<SbbCompactPaginatorElement>).setInheritedLanguage;
      }
    });
  });

  describe('paginator accessibility labels', () => {
    it('updates generated labels when carousel language changes', async () => {
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Next slide');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Previous slide');
      expect(paginator.accessibilityPageLabel).to.equal('Slide');

      element.lang = 'de';
      await waitForLitRender(element);
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Nächste Folie');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Vorherige Folie');
      expect(paginator.accessibilityPageLabel).to.equal('Folie');

      element.lang = 'fr';
      await waitForLitRender(element);
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Diapositive suivante');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Diapositive précédente');
      expect(paginator.accessibilityPageLabel).to.equal('Diapositive');
      expect(paginator.shadowRoot!.textContent).to.contain('Diapositive 1 sur 3');
    });

    it('preserves custom labels and regenerates labels cleared by consumers', async () => {
      await waitForLitRender(paginator);
      paginator.accessibilityNextPageLabel = 'Custom next';
      paginator.accessibilityPageLabel = 'Custom page';
      element.lang = 'de';
      await waitForLitRender(element);
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Custom next');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Vorherige Folie');
      expect(paginator.accessibilityPageLabel).to.equal('Custom page');

      paginator.accessibilityNextPageLabel = '';
      element.lang = 'fr';
      await waitForLitRender(element);
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Diapositive suivante');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Diapositive précédente');
      expect(paginator.accessibilityPageLabel).to.equal('Custom page');
    });

    it('follows paginator language when carousel language is unset', async () => {
      paginator.lang = 'de';
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Nächste Folie');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Vorherige Folie');
      expect(paginator.accessibilityPageLabel).to.equal('Folie');
    });

    it('updates labels after reconnecting', async () => {
      await waitForLitRender(paginator);
      const parent = element.parentElement!;
      element.remove();
      element.lang = 'de';
      parent.append(element);
      await waitForLitRender(element);
      await waitForLitRender(paginator);
      expect(paginator.accessibilityNextPageLabel).to.equal('Nächste Folie');
      expect(paginator.accessibilityPreviousPageLabel).to.equal('Vorherige Folie');
      expect(paginator.accessibilityPageLabel).to.equal('Folie');
    });

    it('updates a replacement paginator without changing the removed paginator', async () => {
      await waitForLitRender(paginator);
      const slot = element.shadowRoot!.querySelector('slot')!;
      const slotChanged = new Promise<void>((resolve) =>
        slot.addEventListener('slotchange', () => resolve(), { once: true }),
      );
      const replacement = document.createElement('sbb-compact-paginator');
      paginator.replaceWith(replacement);
      await slotChanged;

      element.lang = 'de';
      await waitForLitRender(element);
      await waitForLitRender(replacement);
      expect(replacement.accessibilityNextPageLabel).to.equal('Nächste Folie');
      expect(replacement.accessibilityPreviousPageLabel).to.equal('Vorherige Folie');
      expect(replacement.accessibilityPageLabel).to.equal('Folie');
      expect(paginator.accessibilityNextPageLabel).to.equal('Next slide');
    });

    it('follows document language changes', async () => {
      await waitForLitRender(paginator);
      const originalLanguage = document.documentElement.lang;
      try {
        const languageChanged = new Promise<void>((resolve) =>
          paginator.addEventListener('languagechange', () => resolve(), { once: true }),
        );
        document.documentElement.lang = 'fr';
        await languageChanged;
        await waitForLitRender(paginator);
        expect(paginator.accessibilityNextPageLabel).to.equal('Diapositive suivante');
        expect(paginator.accessibilityPreviousPageLabel).to.equal('Diapositive précédente');
        expect(paginator.accessibilityPageLabel).to.equal('Diapositive');
      } finally {
        document.documentElement.lang = originalLanguage;
      }
    });

    it('preserves initial custom labels and refreshes labels moved between carousels', async () => {
      const root = await fixture<HTMLDivElement>(html`
        <div>
          <sbb-carousel>
            <sbb-carousel-list></sbb-carousel-list>
            <sbb-compact-paginator
              accessibility-next-page-label="Custom next"
            ></sbb-compact-paginator>
          </sbb-carousel>
          <sbb-carousel lang="de">
            <sbb-carousel-list></sbb-carousel-list>
          </sbb-carousel>
        </div>
      `);
      const [source, destination] = root.querySelectorAll('sbb-carousel');
      const movedPaginator = source.querySelector('sbb-compact-paginator')!;
      await waitForLitRender(movedPaginator);
      expect(movedPaginator.accessibilityNextPageLabel).to.equal('Custom next');
      expect(movedPaginator.accessibilityPreviousPageLabel).to.equal('Previous slide');

      const slot = destination.shadowRoot!.querySelector('slot')!;
      const slotChanged = new Promise<void>((resolve) =>
        slot.addEventListener('slotchange', () => resolve(), { once: true }),
      );
      destination.append(movedPaginator);
      await slotChanged;
      await waitForLitRender(movedPaginator);
      expect(movedPaginator.accessibilityNextPageLabel).to.equal('Custom next');
      expect(movedPaginator.accessibilityPreviousPageLabel).to.equal('Vorherige Folie');
      expect(movedPaginator.accessibilityPageLabel).to.equal('Folie');
    });
  });
});
