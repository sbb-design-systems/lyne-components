import { assert, aTimeout, expect, fixture } from '@open-wc/testing';
import { sendKeys, setViewport } from '@web/test-runner-commands';
import { html } from 'lit/static-html.js';
import type { Context } from 'mocha';
import { type SinonSpy, type SinonStub, spy, stub } from 'sinon';

import type { SbbButtonElement } from '../button.ts';
import { sbbBreakpointLargeMinPx, tabKey } from '../core/testing/private.ts';
import { EventSpy, waitForCondition, waitForLitRender } from '../core/testing.ts';
import { i18nDialog, sbbLiveAnnouncer } from '../core.ts';

import { assignOverlayResult, SbbOverlayCloseEvent } from './overlay-base-element.ts';
import { SbbOverlayElement } from './overlay.component.ts';

import '../button.ts';
import '../icon.ts';
import '../overlay.ts';

async function openOverlay(element: SbbOverlayElement): Promise<void> {
  const beforeOpenSpy = new EventSpy(SbbOverlayElement.events.beforeopen, element);
  const openSpy = new EventSpy(SbbOverlayElement.events.open, element);

  element.open();
  await waitForLitRender(element);

  await beforeOpenSpy.calledOnce();
  expect(beforeOpenSpy.count).to.be.equal(1);

  await openSpy.calledOnce();
  expect(openSpy.count).to.be.equal(1);
  expect(element).to.match(':state(state-opened)');
  expect(element).to.match(':popover-open');
}

describe('sbb-overlay', () => {
  describe('basic', () => {
    let element: SbbOverlayElement, announceStub: SinonStub, announceClearSpy: SinonSpy;

    beforeEach(async () => {
      announceStub = stub(sbbLiveAnnouncer, 'announce').returns(Promise.resolve());
      announceClearSpy = spy(sbbLiveAnnouncer, 'clear');
      await setViewport({ width: sbbBreakpointLargeMinPx, height: 600 });
      element = await fixture(html`
        <sbb-overlay accessibility-label="Label">
          <p>Overlay content</p>
          <p>Overlay content</p>
          <p>Overlay content</p>
          <p>Overlay content</p>
        </sbb-overlay>
      `);
    });

    afterEach(() => {
      announceStub?.restore();
      announceClearSpy?.restore();
    });

    it('renders', () => {
      assert.instanceOf(element, SbbOverlayElement);
    });

    it('opens the overlay', async () => {
      await openOverlay(element);
    });

    it('does not open the overlay if prevented', async () => {
      const beforeOpenSpy = new EventSpy(SbbOverlayElement.events.beforeopen, element);
      const openSpy = new EventSpy(SbbOverlayElement.events.open, element);

      element.addEventListener(SbbOverlayElement.events.beforeopen, (ev) => ev.preventDefault());

      element.open();
      await waitForLitRender(element);

      await beforeOpenSpy.calledOnce();
      expect(beforeOpenSpy.count).to.be.equal(1);
      expect(openSpy.count).to.be.equal(0);
      expect(element).to.match(':state(state-closed)');
    });

    it('closes the overlay', async function (this: Context) {
      // Flaky on WebKit
      this.retries(3);
      const beforeCloseSpy = new EventSpy(SbbOverlayElement.events.beforeclose, element);
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);
      await waitForCondition(() => announceStub.called);

      expect(announceStub).to.have.been.calledWith(`${i18nDialog.en}, Label`);

      element.close();
      await waitForLitRender(element);

      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);

      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);
      expect(element).to.match(':state(state-closed)');
      expect(element).not.to.match(':popover-open');
      expect(announceClearSpy).to.have.been.calledOnce;
    });

    it('opens and closes the overlay with non-zero animation duration', async () => {
      (globalThis as { disableAnimation?: boolean }).disableAnimation = false;

      element.style.setProperty('--sbb-overlay-animation-duration', '1ms');
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      element.close();
      await waitForLitRender(element);

      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);
      expect(element).to.match(':state(state-closed)');
    });

    it('preserves the first close result and target during the closing animation', async () => {
      const beforeCloseSpy = new EventSpy<SbbOverlayCloseEvent>(
        SbbOverlayElement.events.beforeclose,
        element,
      );
      const closeSpy = new EventSpy<SbbOverlayCloseEvent>(SbbOverlayElement.events.close, element);
      const closeButton = document.createElement('button');
      element.append(closeButton);
      await openOverlay(element);

      (globalThis as { disableAnimation?: boolean }).disableAnimation = false;
      element.style.setProperty('--sbb-overlay-animation-duration', '100ms');

      element.close('saved', closeButton);
      expect(element).to.match(':state(state-closing)');
      element.close();

      const beforeCloseEvent = await beforeCloseSpy.calledOnce();
      expect(beforeCloseEvent.result).to.equal('saved');
      expect(beforeCloseEvent.closeTarget).to.equal(closeButton);

      const closeEvent = await closeSpy.calledOnce();
      expect(closeEvent.result).to.equal('saved');
      expect(closeEvent.closeTarget).to.equal(closeButton);
    });

    it('does not close the overlay if prevented', async () => {
      const beforeCloseSpy = new EventSpy(SbbOverlayElement.events.beforeclose, element);
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      element.addEventListener(SbbOverlayElement.events.beforeclose, (ev) => ev.preventDefault());

      element.close();
      await waitForLitRender(element);

      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);
      expect(closeSpy.count).to.be.equal(0);
      expect(element).to.match(':state(state-opened)');
    });

    it('closes the overlay on close button click', async () => {
      const closeButton = element.shadowRoot!.querySelector('[sbb-overlay-close]') as HTMLElement;
      const beforeCloseSpy = new EventSpy(SbbOverlayElement.events.beforeclose, element);
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      closeButton.click();
      await waitForLitRender(element);

      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);

      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);

      expect(element).to.match(':state(state-closed)');
    });

    it('closes the overlay on Esc key press', async () => {
      const beforeCloseSpy = new EventSpy(SbbOverlayElement.events.beforeclose, element);
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      await sendKeys({ press: tabKey });
      await waitForLitRender(element);

      await sendKeys({ press: 'Escape' });
      await waitForLitRender(element);

      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);

      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);

      expect(element).to.match(':state(state-closed)');
    });

    it('closes stacked overlays one by one on ESC key pressed', async () => {
      element = await fixture(html`
        <sbb-overlay>
          <p>Overlay content</p>
        </sbb-overlay>

        <sbb-overlay id="stacked-overlay">
          <p>Stacked overlay content</p>
        </sbb-overlay>
      `);

      const beforeOpenSpy = new EventSpy(SbbOverlayElement.events.beforeopen, null, {
        capture: true,
      });
      const openSpy = new EventSpy(SbbOverlayElement.events.open, null, { capture: true });
      const beforeCloseSpy = new EventSpy(SbbOverlayElement.events.beforeclose, null, {
        capture: true,
      });
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, null, { capture: true });

      await openOverlay(element);

      const stackedOverlay = document.querySelector('#stacked-overlay') as SbbOverlayElement;

      stackedOverlay.open();
      await waitForLitRender(element);

      await beforeOpenSpy.calledTimes(2);
      expect(beforeOpenSpy.count).to.be.equal(2);

      await openSpy.calledTimes(2);
      expect(openSpy.count).to.be.equal(2);

      expect(stackedOverlay).to.match(':state(state-opened)');

      await sendKeys({ press: tabKey });
      await waitForLitRender(element);

      await sendKeys({ press: 'Escape' });
      await waitForLitRender(element);

      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);

      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);

      expect(stackedOverlay).to.match(':state(state-closed)');
      expect(element).to.match(':state(state-opened)');

      await sendKeys({ press: tabKey });
      await waitForLitRender(element);

      await sendKeys({ press: 'Escape' });
      await waitForLitRender(element);

      await beforeCloseSpy.calledTimes(2);
      expect(beforeCloseSpy.count).to.be.equal(2);

      await closeSpy.calledTimes(2);
      expect(closeSpy.count).to.be.equal(2);

      expect(stackedOverlay).to.match(':state(state-closed)');
      expect(element).to.match(':state(state-closed)');
    });

    it('should clear the announcement on keyboard interaction', async () => {
      await openOverlay(element);

      await waitForCondition(() => announceStub.called);
      expect(announceStub).to.have.been.calledWith(`${i18nDialog.en}, Label`);

      await sendKeys({ press: tabKey });
      await waitForLitRender(element);

      expect(announceClearSpy).to.have.been.calledOnce;
    });

    it('should clear the announcement on click interaction', async () => {
      await openOverlay(element);

      await waitForCondition(() => announceStub.called);
      expect(announceStub).to.have.been.calledWith(`${i18nDialog.en}, Label`);

      element.click();
      await waitForLitRender(element);

      expect(announceClearSpy).to.have.been.calledOnce;
    });

    it('should announce accessibility label if explicitly set', async () => {
      element.accessibilityLabel = 'Special Overlay';

      await openOverlay(element);
      await waitForCondition(() => announceStub.called);

      expect(announceStub).to.have.been.calledWith(`${i18nDialog.en}, Special Overlay`);
    });

    it(`does not announce the title after close during the announcement delay`, async () => {
      const liveRegion = document.querySelector('.sbb-live-announcer-element')!;
      element.open();
      await waitForCondition(() => announceStub.called);
      expect(liveRegion.textContent).to.equal('');

      element.close();

      // Wait for the announcement delay to pass
      await aTimeout(101);
      expect(liveRegion.textContent).to.equal('');
    });

    it(`it clears announced text on close`, async () => {
      const liveRegion = document.querySelector('.sbb-live-announcer-element')!;
      element.open();
      await waitForCondition(() => announceStub.called);
      expect(liveRegion.textContent).to.equal('');

      // Wait for the announcement delay to pass
      await aTimeout(101);
      element.close();

      expect(liveRegion.textContent).to.equal('');
    });

    it('does forward scroll event to document', async () => {
      const openSpy = new EventSpy(SbbOverlayElement.events.open, element);

      element.open();
      await waitForLitRender(element);
      await openSpy.calledOnce();

      await setViewport({ width: 320, height: 300 });

      const scrollSpy = new EventSpy('scroll', document);
      const scrollContext = element.shadowRoot!.querySelector('.sbb-overlay__content')!;

      scrollContext.scrollTo(0, 400);

      await scrollSpy.calledOnce();
      expect(scrollSpy.count).to.be.equal(1);
    });

    it('should abort native opening when synchronously closed', () => {
      element.addEventListener('open', () => element.close(), { once: true });

      element.showPopover();

      expect(element).to.match(':state(state-closed)');
      expect(element).not.to.match(':popover-open');
    });
  });

  describe('with trigger', () => {
    let element: SbbOverlayElement, trigger: HTMLElement;

    beforeEach(async () => {
      await setViewport({ width: sbbBreakpointLargeMinPx, height: 600 });
      const root = await fixture(html`
        <div>
          <button id="trigger"></button>
          <sbb-overlay trigger="trigger">Content</sbb-overlay>
        </div>
      `);
      element = root.querySelector('sbb-overlay')!;
      trigger = root.querySelector('#trigger')!;
    });

    it('configures trigger', () => {
      expect(trigger.ariaHasPopup).to.be.equal('dialog');
      expect(trigger.ariaControlsElements).to.include(element);
      expect(trigger.getAttribute('aria-expanded')).to.be.equal('false');

      trigger.click();
      expect(element.isOpen).to.be.true;
      expect(trigger.getAttribute('aria-expanded')).to.be.equal('true');
    });

    it('updates trigger connected by id', async () => {
      trigger.id = '';
      await waitForLitRender(element);
      expect(trigger.ariaHasPopup).to.be.null;

      trigger.id = 'trigger';
      await waitForLitRender(element);
      expect(trigger.ariaHasPopup).not.to.be.null;
    });

    it('accepts trigger as HTML Element', async () => {
      trigger.id = '';
      await waitForLitRender(element);
      expect(trigger.ariaHasPopup).to.be.null;

      element.trigger = trigger;
      await waitForLitRender(element);
      expect(trigger.ariaHasPopup).not.to.be.null;
    });

    it('allows removing the trigger', async () => {
      expect(trigger.ariaHasPopup).not.to.be.null;

      element.trigger = null;
      await waitForLitRender(element);
      expect(trigger.ariaHasPopup).to.be.null;
    });

    it('init with HtmlElement as trigger', async () => {
      trigger = await fixture(html`<sbb-button id="overlay-trigger">Menu trigger</sbb-button>`);
      element = await fixture(html`<sbb-overlay .trigger=${trigger}></sbb-overlay>`);

      const beforeOpenSpy = new EventSpy(SbbOverlayElement.events.beforeopen, element);
      const openSpy = new EventSpy(SbbOverlayElement.events.open, element);

      trigger.click();

      await beforeOpenSpy.calledOnce();
      expect(beforeOpenSpy.count).to.be.equal(1);

      await openSpy.calledOnce();
      expect(openSpy.count).to.be.equal(1);

      expect(element).to.match(':state(state-opened)');
      expect(element).to.match(':popover-open');
    });

    it('closes and restores focus', async () => {
      trigger.focus();
      expect(document.activeElement).to.be.equal(trigger);

      trigger.click();
      expect(element.isOpen).to.be.true;
      await waitForCondition(() => document.activeElement !== trigger, 2);
      expect(document.activeElement).not.to.be.equal(trigger);

      await sendKeys({ press: 'Escape' });
      expect(element.isOpen).to.be.false;
      expect(document.activeElement).to.be.equal(trigger);
    });

    it('closes and skips focus restoration', async () => {
      element.skipFocusRestoration = true;

      trigger.focus();
      expect(document.activeElement).to.be.equal(trigger);

      trigger.click();
      expect(element.isOpen).to.be.true;
      await waitForCondition(() => document.activeElement !== trigger, 2);
      expect(document.activeElement).not.to.be.equal(trigger);

      await sendKeys({ press: 'Escape' });
      expect(element.isOpen).to.be.false;
      expect(document.activeElement).not.to.be.equal(trigger);
    });
  });

  describe('nested overlays', () => {
    let root: HTMLElement;
    let openButton: SbbButtonElement;
    let nestedOpenButton: SbbButtonElement;
    let closeButton: HTMLElement;
    let nestedCloseButton: HTMLElement;
    let overlay: SbbOverlayElement;
    let nestedOverlay: SbbOverlayElement;
    let openSpy: EventSpy<Event>;
    let closeSpy: EventSpy<Event>;
    let nestedOpenSpy: EventSpy<Event>;
    let nestedCloseSpy: EventSpy<Event>;

    beforeEach(async () => {
      root = await fixture(html`
        <div>
          <sbb-button id="button-1">Open overlay</sbb-button>
          <sbb-overlay trigger="button-1">
            <sbb-button id="button-2">Open nested overlay</sbb-button>
            <sbb-overlay trigger="button-2">Nested overlay content</sbb-overlay>
          </sbb-overlay>
        </div>
      `);

      openButton = root.querySelector<SbbButtonElement>('#button-1')!;
      nestedOpenButton = root.querySelector<SbbButtonElement>('#button-2')!;
      overlay = root.querySelector<SbbOverlayElement>('sbb-overlay')!;
      nestedOverlay = overlay.querySelector<SbbOverlayElement>('sbb-overlay')!;
      closeButton = overlay.shadowRoot!.querySelector('[sbb-overlay-close]') as HTMLElement;
      nestedCloseButton = nestedOverlay.shadowRoot!.querySelector(
        '[sbb-overlay-close]',
      ) as HTMLElement;
      openSpy = new EventSpy(SbbOverlayElement.events.open, overlay);
      closeSpy = new EventSpy(SbbOverlayElement.events.close, overlay);
      nestedOpenSpy = new EventSpy(SbbOverlayElement.events.open, nestedOverlay);
      nestedCloseSpy = new EventSpy(SbbOverlayElement.events.close, nestedOverlay);
    });

    it('should only close most upper overlay when pressing close button', async () => {
      openButton.click();
      await openSpy.calledOnce();

      expect(overlay).to.match(':state(state-opened)');
      expect(getComputedStyle(overlay).display).to.be.equal('block');
      expect(nestedOverlay).not.to.match(':state(state-opened)');
      expect(getComputedStyle(nestedOverlay).display).to.be.equal('none');

      nestedOpenButton.click();
      await nestedOpenSpy.calledOnce();

      expect(overlay).to.match(':state(state-opened)');
      expect(getComputedStyle(overlay).display).to.be.equal('block');
      expect(nestedOverlay).to.match(':state(state-opened)');
      expect(getComputedStyle(nestedOverlay).display).to.be.equal('block');

      nestedCloseButton.click();
      await nestedCloseSpy.calledOnce();

      expect(overlay).to.match(':state(state-opened)');
      expect(nestedOverlay).to.match(':state(state-closed)');

      // Should not throw when overlay was removed from DOM before closing
      nestedOverlay.remove();

      closeButton.click();
      await closeSpy.calledOnce();
      expect(overlay).to.match(':state(state-closed)');
      expect(nestedOverlay).to.match(':state(state-closed)');
    });

    it('should only close most upper overlay when pressing Escape', async function (this: Context) {
      // Flaky on WebKit
      this.retries(3);

      (globalThis as { disableAnimation?: boolean }).disableAnimation = false;

      nestedOverlay.style.setProperty('--sbb-overlay-animation-duration', '100ms');

      await aTimeout(0);

      openButton.click();
      await openSpy.calledOnce();

      nestedOpenButton.click();
      await waitForLitRender(overlay);
      expect(nestedOverlay).to.match(':state(state-opening)');
      await sendKeys({ press: 'Escape' });
      await waitForLitRender(overlay);
      expect(nestedOverlay).to.match(':state(state-closing)');
      await nestedCloseSpy.calledOnce();

      expect(overlay).to.match(':state(state-opened)');
      expect(nestedOverlay).to.match(':state(state-closed)');
    });

    it('should prevent opening a nested overlay if outer is closed or closing', async () => {
      openButton.click();
      await openSpy.calledOnce();

      await sendKeys({ press: 'Escape' });
      nestedOpenButton.click();
      expect(nestedOverlay, 'nested overlay should stay close').to.match(':state(state-closed)');
      await closeSpy.calledOnce();
      expect(nestedOverlay, 'nested overlay').to.match(':state(state-closed)');
      expect(overlay, 'outer overlay').to.match(':state(state-closed)');
    });

    it('should not finish closing parent overlay on nested animationend', async () => {
      (globalThis as { disableAnimation?: boolean }).disableAnimation = false;

      overlay.style.setProperty('--sbb-overlay-animation-duration', '10ms');
      nestedOverlay.style.setProperty('--sbb-overlay-animation-duration', '10ms');

      await aTimeout(0);

      await openOverlay(overlay);
      await openOverlay(nestedOverlay);

      // Start closing both overlays.
      overlay.close();
      nestedOverlay.close();

      expect(overlay).to.match(':state(state-closing)');
      expect(nestedOverlay).to.match(':state(state-closing)');

      // Simulate the nested overlay's animation ending.
      nestedOverlay.dispatchEvent(
        new AnimationEvent('animationend', {
          bubbles: true,
          animationName: 'close',
        }),
      );

      // The parent must not finish closing because of the child's animation.
      expect(overlay).to.match(':state(state-closing)');
      expect(nestedOverlay).to.match(':state(state-closed)');
    });
  });

  describe('assignOverlayResult and SbbOverlayCloseEvent', () => {
    let element: SbbOverlayElement;

    beforeEach(async () => {
      element = await fixture(html`
        <sbb-overlay>
          <button id="close-with-attribute-result" sbb-overlay-close="simple-result">
            Close with attribute result
          </button>
          <button id="close-with-assigned-result" sbb-overlay-close>
            Close with assigned result
          </button>
          <button id="close-without-result" sbb-overlay-close>Close without result</button>
        </sbb-overlay>
      `);
    });

    it('should emit SbbOverlayCloseEvent with result from attribute', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);
      const closeButton = element.querySelector<HTMLButtonElement>('#close-with-attribute-result')!;

      await openOverlay(element);

      closeButton.click();
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.equal('simple-result');
      expect(event.closeTarget).to.equal(closeButton);
    });

    it('should emit SbbOverlayCloseEvent with assigned result via assignOverlayResult', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);
      const closeButton = element.querySelector<HTMLButtonElement>('#close-with-assigned-result')!;

      // Assign a complex result object
      const complexResult = { success: true, data: { id: 123, name: 'Test' } };
      assignOverlayResult(closeButton, complexResult);

      await openOverlay(element);

      closeButton.click();
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.deep.equal(complexResult);
      expect(event.closeTarget).to.equal(closeButton);
    });

    it('should prioritize assigned result over attribute result', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);
      const closeButton = element.querySelector<HTMLButtonElement>('#close-with-attribute-result')!;

      // Assign a result that should override the attribute
      const overrideResult = { override: true };
      assignOverlayResult(closeButton, overrideResult);

      await openOverlay(element);

      closeButton.click();
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.deep.equal(overrideResult);
      expect(event.result).not.to.equal('simple-result');
    });

    it('should emit SbbOverlayCloseEvent with null result when no result is provided', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);
      const closeButton = element.querySelector<HTMLButtonElement>('#close-without-result')!;

      await openOverlay(element);

      closeButton.click();
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.be.null;
      expect(event.closeTarget).to.equal(closeButton);
    });

    it('should emit SbbOverlayCloseEvent with null closeTarget when closed programmatically', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      element.close();
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.be.null;
      expect(event.closeTarget).to.be.null;
    });

    it('should emit SbbOverlayCloseEvent with result when closed programmatically with result', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      const programmaticResult = { reason: 'user-action' };
      element.close(programmaticResult);
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.deep.equal(programmaticResult);
      expect(event.closeTarget).to.be.null;
    });

    it('should emit SbbOverlayCloseEvent with null closeTarget when closed via Escape', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      await sendKeys({ press: 'Escape' });
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.be.null;
      expect(event.closeTarget).to.be.null;
    });

    it('should emit result with closeTarget when close() is called', async () => {
      const closeSpy = new EventSpy(SbbOverlayElement.events.close, element);

      await openOverlay(element);

      element.close({ custom: 'result' });
      await closeSpy.calledOnce();

      const event = closeSpy.lastEvent as SbbOverlayCloseEvent;
      expect(event).to.be.instanceOf(SbbOverlayCloseEvent);
      expect(event.result).to.deep.equal({ custom: 'result' });
    });
  });
});
