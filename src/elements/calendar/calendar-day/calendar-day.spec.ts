import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { SbbCalendarElement } from '../../calendar.ts';
import { elementInternalsSpy, fixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';
import { defaultDateAdapter } from '../../core.ts';

import { SbbCalendarDayElement } from './calendar-day.component.ts';
import { createSlottedDays } from './calendar-day.helper.private.ts';

describe('sbb-calendar-day', () => {
  let root: SbbCalendarElement;
  let todayElement: SbbCalendarDayElement;
  const elementInternals = elementInternalsSpy();

  const today = new Date();
  const month = defaultDateAdapter.getMonth(today);
  const year = defaultDateAdapter.getYear(today);
  const currentDaySlotNameSelector = `sbb-calendar-day[slot="${defaultDateAdapter.toIso8601(today)}"]`;

  beforeEach(async () => {
    root = await fixture(html` <sbb-calendar> ${createSlottedDays(year, month)} </sbb-calendar> `);
    todayElement = root.querySelector(currentDaySlotNameSelector)!;
  });

  it('renders', async () => {
    assert.instanceOf(root, SbbCalendarElement);
    assert.instanceOf(todayElement, SbbCalendarDayElement);
  });

  it('resolves its language and emits language changes', async () => {
    todayElement.lang = 'fr';
    await waitForLitRender(todayElement);
    const previousLanguages: (string | undefined)[] = [];
    todayElement.addEventListener('languagechange', (event) =>
      previousLanguages.push(event.previousLanguage),
    );

    todayElement.lang = 'it';
    await waitForLitRender(todayElement);
    expect(todayElement.lang).to.equal('it');
    expect(previousLanguages).to.deep.equal(['fr']);

    // Change calendar lang would override day lang
    root.lang = 'de';
    await waitForLitRender(root);
    expect(todayElement.lang).to.equal('de');
    expect(previousLanguages).to.deep.equal(['fr', 'it']);
  });

  it('should have the correct properties on todayElement', async () => {
    expect(todayElement).to.match(':state(current)');
    expect(todayElement).not.to.match(':state(crossed-out)');
    expect(todayElement).not.to.match(':state(selected)');
    expect(todayElement.disabled).to.be.false;
    expect(elementInternals.get(todayElement)!.ariaCurrent).to.be.equal('date');
  });

  it('updates the date label when the calendar language changes', async () => {
    root.lang = 'fr';
    await waitForLitRender(root);

    expect(elementInternals.get(todayElement)!.ariaLabel).to.equal(
      defaultDateAdapter.getAccessibilityFormatDate(today, 'fr'),
    );
  });

  describe('lang propagation', () => {
    it('parent set, day unset', async () => {
      root.lang = 'fr';
      await waitForLitRender(root);
      expect(todayElement.lang).to.equal('fr');
    });

    it('parent unset, day set', async () => {
      todayElement.lang = 'it';
      await waitForLitRender(todayElement);
      // Trigger a parent re-render unrelated to lang
      root.min = new Date(`${year}-${month}-01`);
      await waitForLitRender(root);
      expect(todayElement.lang).to.equal('it');
    });

    it('parent set, day set', async () => {
      todayElement.lang = 'it';
      await waitForLitRender(todayElement);
      root.lang = 'de';
      await waitForLitRender(root);
      expect(todayElement.lang).to.equal('de');
    });

    it('restores the slotted day language and date label when the calendar override is removed', async () => {
      todayElement.lang = 'it';
      await waitForLitRender(todayElement);
      root.lang = 'fr';
      await waitForLitRender(root);
      expect(todayElement.lang).to.equal('fr');
      root.removeAttribute('lang');
      await waitForLitRender(root);
      expect(todayElement.lang).to.equal('it');
      expect(elementInternals.get(todayElement)!.ariaLabel).to.equal(
        defaultDateAdapter.getAccessibilityFormatDate(today, 'it'),
      );
    });

    it('releases the calendar language and date label when moved out of the calendar', async () => {
      todayElement.lang = 'it';
      root.lang = 'fr';
      await waitForLitRender(root);
      expect(todayElement.lang).to.equal('fr');

      root.parentElement!.append(todayElement);
      expect(todayElement.lang).to.equal('it');
      expect(elementInternals.get(todayElement)!.ariaLabel).to.equal(
        defaultDateAdapter.getAccessibilityFormatDate(today, 'it'),
      );
    });

    it('propagates an explicit parent lang even when the resolved lang stays unchanged', async () => {
      const originalDocumentLang = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'en');
      try {
        todayElement.lang = 'it';
        await waitForLitRender(todayElement);

        // root has no override, so its resolved lang already is 'en' (document fallback);
        // explicitly setting it to the same resolved value must still propagate.
        expect(root.lang).to.equal('en');
        root.lang = 'en';
        await waitForLitRender(root);
        expect(todayElement.lang).to.equal('en');
      } finally {
        if (originalDocumentLang === null) {
          document.documentElement.removeAttribute('lang');
        } else {
          document.documentElement.setAttribute('lang', originalDocumentLang);
        }
      }
    });
  });

  it('should react to calendar property changes', async () => {
    root.value = new Date(`${year}-${month}-15`);
    root.min = new Date(`${year}-${month}-10`);
    root.max = new Date(`${year}-${month}-20`);
    root.dateFilter = (d: Date | null): boolean => !!d && d.getDate() % 2 === 1;
    await waitForLitRender(root);
    const selectedDaySelector = `sbb-calendar-day[slot="${defaultDateAdapter.toIso8601(root.value)}"]`;
    const selectedElement = root.querySelector<SbbCalendarDayElement>(selectedDaySelector)!;
    expect(selectedElement).to.match(':state(selected)');
    expect(elementInternals.get(selectedElement)!.ariaPressed).to.be.equal('true');

    const lowerThanMinSelector = `sbb-calendar-day[slot="${defaultDateAdapter.toIso8601(new Date(`${year}-${month}-01`))}"]`;
    const lowerThanMinElement = root.querySelector<SbbCalendarDayElement>(lowerThanMinSelector)!;
    expect(lowerThanMinElement.disabled).to.be.true;
    expect(elementInternals.get(lowerThanMinElement)!.ariaDisabled).to.be.equal('true');

    const higherThanMaxSelector = `sbb-calendar-day[slot="${defaultDateAdapter.toIso8601(new Date(`${year}-${month}-25`))}"]`;
    const higherThanMaxElement = root.querySelector<SbbCalendarDayElement>(higherThanMaxSelector)!;
    expect(higherThanMaxElement.disabled).to.be.true;
    expect(elementInternals.get(higherThanMaxElement)!.ariaDisabled).to.be.equal('true');

    const filteredOutSelector = `sbb-calendar-day[slot="${defaultDateAdapter.toIso8601(new Date(`${year}-${month}-18`))}"]`;
    const filteredOutElement = root.querySelector<SbbCalendarDayElement>(filteredOutSelector)!;
    expect(filteredOutElement).to.match(':state(crossed-out)');
  });
});
