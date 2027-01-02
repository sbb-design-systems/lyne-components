import { assert, aTimeout, expect } from '@open-wc/testing';
import { resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import { html } from 'lit/static-html.js';
import type { Context } from 'mocha';

import type { SbbButtonElement } from '../button.ts';
import { fixture, tabKey } from '../core/testing/private.ts';
import { EventSpy, waitForLitRender } from '../core/testing.ts';
import { mergeConfig } from '../core.ts';

import { SbbTooltipElement } from './tooltip.component.ts';

import '../button.ts';
import '../tooltip.ts';

describe('sbb-tooltip', () => {
  let element: SbbTooltipElement;
  let trigger: SbbButtonElement;
  let openSpy: EventSpy<Event>;
  let closeSpy: EventSpy<Event>;

  const defaultPositionArea = 'block-start';
  const defaultPositionTryFallbacks =
    'block-start span-inline-end, block-start span-inline-start, block-end,\n    block-end span-inline-end, block-end span-inline-start';

  describe('general behavior', () => {
    let otherElem: HTMLElement;

    afterEach(async () => {
      await resetMouse();
    });

    beforeEach(async () => {
      await fixture(html`
        <div style="padding: 6rem">
          <a href="#"></a>
          <sbb-button id="test-id">Button</sbb-button>
          <sbb-tooltip trigger="test-id">Test</sbb-tooltip>
          <a href="#"></a>
        </div>
      `);
      otherElem = document.querySelector('a')!;
      trigger = document.querySelector('sbb-button')!;
      element = document.querySelector('sbb-tooltip')!;
      openSpy = new EventSpy(SbbTooltipElement.events.open, element);
      closeSpy = new EventSpy(SbbTooltipElement.events.close, element);
    });

    it('renders', async () => {
      assert.instanceOf(element, SbbTooltipElement);
      expect(trigger.ariaDescribedByElements).contains(element);
    });

    it('opens as a native popover via showPopover()', async () => {
      element.showPopover();

      await openSpy.calledOnce();
      expect(element).to.match(':state(state-opened)');
      expect(element).to.match(':popover-open');
    });

    it('should open on hover', async () => {
      const beforeOpenSpy = new EventSpy(SbbTooltipElement.events.beforeopen, element);
      const position = trigger.getBoundingClientRect();
      await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] });

      await beforeOpenSpy.calledOnce();
      await openSpy.calledOnce();
      expect(element).to.match(':state(state-opened)');
    });

    it('should close on mouse leave', async () => {
      const position = trigger.getBoundingClientRect();
      await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] });
      await openSpy.calledOnce();

      await sendMouse({ type: 'move', position: [position.x + 500, position.y + 500] });
      await closeSpy.calledOnce();

      expect(element).to.match(':state(state-closed)');
    });

    it('should open on focus', async () => {
      const beforeOpenSpy = new EventSpy(SbbTooltipElement.events.beforeopen, element);

      otherElem.focus();
      await sendKeys({ press: tabKey });

      await beforeOpenSpy.calledOnce();
      await openSpy.calledOnce();
      expect(element).to.match(':state(state-opened)');
    });

    it('should not open on focus when input modality is not keyboard', async () => {
      // Programmatic focus without a preceding keyboard event must not open the tooltip.
      trigger.focus();
      await aTimeout(50);

      expect(openSpy.count).to.equal(0);
      expect(element).to.match(':state(state-closed)');
    });

    it('should close on blur', async () => {
      otherElem.focus();
      await sendKeys({ press: tabKey });
      await openSpy.calledOnce();

      await sendKeys({ press: tabKey });

      await closeSpy.calledOnce();
      expect(element).to.match(':state(state-closed)');
    });

    it('should stay open when hovering the tooltip', async () => {
      const triggerPosition = trigger.getBoundingClientRect();
      await sendMouse({
        type: 'move',
        position: [
          Math.round(triggerPosition.x + triggerPosition.width / 2),
          Math.round(triggerPosition.y + triggerPosition.height / 2),
        ],
      });

      await openSpy.calledOnce();
      expect(element).to.match(':state(state-opened)');

      // Move the mouse on the tooltip (which is top-centered)
      await sendMouse({
        type: 'move',
        position: [
          Math.round(triggerPosition.x + triggerPosition.width / 2),
          Math.round(triggerPosition.y - 20),
        ],
      });
      await aTimeout(200); // Wait some time to confirm it doesn't close

      expect(element).to.match(':state(state-opened)');
    });

    for (const [area, side] of [
      ['block-start', 'top'],
      ['block-end', 'bottom'],
      ['inline-start', 'left'],
      ['inline-end', 'right'],
      ['top span-right', 'top'],
      ['right span-bottom', 'right'],
    ] as const) {
      it(`should set position-${side} state for position-area ${area}`, async () => {
        // Ensure enough space around the trigger for every position.
        trigger.style.margin = '200px';
        element.style.setProperty('--sbb-overlay-position-area', area);
        element.style.setProperty('--sbb-overlay-position-try-fallbacks', 'none');
        await waitForLitRender(element);

        element.open();
        await openSpy.calledOnce();

        const sides = ['top', 'bottom', 'left', 'right'];
        expect(element).to.match(`:state(position-${side})`);
        for (const other of sides.filter((s) => s !== side)) {
          expect(element).not.to.match(`:state(position-${other})`);
        }

        const triggerRect = trigger.getBoundingClientRect();
        const tooltipRect = element.getBoundingClientRect();
        const placement = {
          top: tooltipRect.bottom <= triggerRect.top + 1,
          bottom: tooltipRect.top >= triggerRect.bottom - 1,
          left: tooltipRect.right <= triggerRect.left + 1,
          right: tooltipRect.left >= triggerRect.right - 1,
        };
        expect(placement[side]).to.be.true;
      });
    }

    it('should update the position state when the placement changes', async () => {
      element.style.setProperty('--sbb-overlay-position-area', 'block-end');
      element.style.setProperty('--sbb-overlay-position-try-fallbacks', 'none');
      element.open();
      await openSpy.calledOnce();
      expect(element).to.match(':state(position-bottom)');

      element.close();
      await closeSpy.calledOnce();
      element.style.setProperty('--sbb-overlay-position-area', 'block-start');
      await waitForLitRender(element);
      element.open();
      await openSpy.calledTimes(2);

      expect(element).to.match(':state(position-top)');
      expect(element).not.to.match(':state(position-bottom)');
    });

    it('should not open when disabled', async () => {
      element.disabled = true;
      await waitForLitRender(element);

      const position = trigger.getBoundingClientRect();
      await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] });

      await aTimeout(200); // Wait some time to confirm it doesn't trigger

      expect(openSpy.count).to.equal(0);
      expect(element).to.match(':state(state-closed)');
    });

    it('should toggle aria-describedby link on disabled', async () => {
      expect(trigger.ariaDescribedByElements).to.deep.equal([element]);

      element.disabled = true;
      await waitForLitRender(element);
      expect(trigger.ariaDescribedByElements).to.be.null;

      element.disabled = false;
      await waitForLitRender(element);
      expect(trigger.ariaDescribedByElements).to.deep.equal([element]);

      element.disabled = false;
      await waitForLitRender(element);
      expect(trigger.ariaDescribedByElements).to.deep.equal([element]);
    });

    it('should open on simulated long press', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);
      element.longPressCloseDelay = 200;
      await waitForLitRender(element);

      trigger.dispatchEvent(new Event('touchstart'));
      await aTimeout(600); // Simulate long press duration

      await openSpy.calledOnce();
      expect(openSpy.count).to.equal(1);

      trigger.dispatchEvent(new Event('touchend'));
      await closeSpy.calledOnce(); // Should close automatically after 'longPressCloseDelay'
      expect(closeSpy.count).to.equal(1);
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(0);
    });

    it('should immediately close the tooltip on user interaction outside of it', async () => {
      element.closeDelay = 10000;
      await waitForLitRender(element);

      const position = trigger.getBoundingClientRect();
      await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] });

      await openSpy.calledOnce();
      expect(openSpy.count).to.equal(1);

      // Any click outside the tooltip should close it immediately
      await sendMouse({ type: 'click', position: [0, 0] });

      await closeSpy.calledOnce(); // Should close automatically after 'longPressCloseDelay'
      expect(closeSpy.count).to.equal(1);
    });

    it('should dispatch outside pointer events only while active', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);

      document.body.click();
      expect(outsidePointerSpy.count).to.equal(0);

      element.open();
      await openSpy.calledOnce();
      document.body.click();
      await closeSpy.calledOnce();
      expect(outsidePointerSpy.count).to.equal(1);

      document.body.click();
      expect(outsidePointerSpy.count).to.equal(1);
    });

    it('should forget a previous pointerdown after closing and reopening', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);

      element.open();
      await openSpy.calledOnce();
      element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
      element.close();
      await closeSpy.calledOnce();

      // The registry does not receive this click while no tooltip is active.
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(0);

      element.open();
      await openSpy.calledTimes(2);
      document.body.click();

      expect(outsidePointerSpy.count).to.equal(1);
      await closeSpy.calledTimes(2);
      expect(element).to.match(':state(state-closed)');
    });

    it('should cancel a pending hover opening on an outside click', async () => {
      element.openDelay = 100;
      await waitForLitRender(element);
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);

      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(1);

      await aTimeout(150);
      expect(openSpy.count).to.equal(0);
      expect(element).to.match(':state(state-closed)');
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(1);
    });

    it('should cancel a pending long press on an outside click', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);

      trigger.dispatchEvent(new Event('touchstart'));
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(1);

      await aTimeout(600);
      expect(openSpy.count).to.equal(0);
      expect(element).to.match(':state(state-closed)');
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(1);
    });

    it('should stop listening for outside clicks after cancelling a touch', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);

      trigger.dispatchEvent(new Event('touchstart'));
      trigger.dispatchEvent(new Event('touchcancel'));
      document.body.click();

      await aTimeout(600);
      expect(openSpy.count).to.equal(0);
      expect(outsidePointerSpy.count).to.equal(0);
    });

    it('should stop listening for outside clicks when opening is prevented', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);
      const beforeOpenSpy = new EventSpy(SbbTooltipElement.events.beforeopen, element);
      element.addEventListener(SbbTooltipElement.events.beforeopen, (event) =>
        event.preventDefault(),
      );

      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      await beforeOpenSpy.calledOnce();
      document.body.click();

      expect(openSpy.count).to.equal(0);
      expect(outsidePointerSpy.count).to.equal(0);
    });

    it('should cancel a pending opening on detach and work after reconnecting', async () => {
      element.openDelay = 100;
      await waitForLitRender(element);
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);
      const parent = element.parentElement!;

      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      element.remove();
      document.body.click();
      parent.appendChild(element);
      await waitForLitRender(element);
      await aTimeout(150);
      document.body.click();

      expect(openSpy.count).to.equal(0);
      expect(outsidePointerSpy.count).to.equal(0);

      element.open();
      await openSpy.calledOnce();
      document.body.click();
      await closeSpy.calledOnce();
      expect(outsidePointerSpy.count).to.equal(1);
    });

    it('should stop listening for outside clicks when reparenting an open tooltip', async () => {
      const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);
      const newParent = document.createElement('div');
      element.parentElement!.appendChild(newParent);

      element.open();
      await openSpy.calledOnce();

      newParent.appendChild(element);
      await waitForLitRender(element);
      expect(element).to.match(':state(state-closed)');
      document.body.click();
      expect(outsidePointerSpy.count).to.equal(0);

      element.open();
      await openSpy.calledTimes(2);
      document.body.click();
      await closeSpy.calledOnce();
      expect(outsidePointerSpy.count).to.equal(1);
    });

    it('should inherit the delays from global configuration', async () => {
      mergeConfig({
        tooltip: {
          openDelay: 100,
          closeDelay: 150,
          longPressCloseDelay: 1000,
        },
      });

      expect(element.openDelay).to.be.equal(100);
      expect(element.closeDelay).to.be.equal(150);
      expect(element.longPressCloseDelay).to.be.equal(1000);

      // reset global config
      mergeConfig({
        tooltip: undefined,
      });
    });

    it('should parse numeric values', async () => {
      element.openDelay = 123;
      element.closeDelay = 456;
      element.longPressCloseDelay = 789;
      expect(element.openDelay).to.be.equal(123);
      expect(element.closeDelay).to.be.equal(456);
      expect(element.longPressCloseDelay).to.be.equal(789);

      element.openDelay = null;
      element.closeDelay = null;
      element.longPressCloseDelay = null;
      expect(element.openDelay).to.be.equal(0);
      expect(element.closeDelay).to.be.equal(0);
      expect(element.longPressCloseDelay).to.be.equal(1500);

      element.openDelay = 'test' as unknown as number;
      element.closeDelay = 'test' as unknown as number;
      element.longPressCloseDelay = 'test' as unknown as number;
      expect(element.openDelay).to.be.equal(0);
      expect(element.closeDelay).to.be.equal(0);
      expect(element.longPressCloseDelay).to.be.equal(1500);
    });

    describe('with delays', () => {
      beforeEach(async () => {
        element.openDelay = 200;
        element.closeDelay = 200;
        await waitForLitRender(element);
      });

      it('should open and close with delays', async function (this: Context) {
        this.retries(3); // This test involves delays, it can be flaky on ci
        const position = trigger.getBoundingClientRect();
        await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] });

        // Should not open immediately
        await aTimeout(0);
        expect(openSpy.count).to.equal(0);

        // Now wait until it opens
        await openSpy.calledOnce();
        expect(openSpy.count).to.equal(1);

        await sendMouse({ type: 'move', position: [position.x + 500, position.y + 500] });

        // Should not close immediately
        await aTimeout(50);
        expect(closeSpy.count).to.equal(0);

        await closeSpy.calledOnce();
        expect(closeSpy.count).to.equal(1);
      });

      it('should keep tooltip close when the mouse leaves before the openDelay', async function (this: Context) {
        const outsidePointerSpy = new EventSpy('overlayOutsidePointer', element);
        this.retries(3); // This test involves delays, it can be flaky on ci
        const position = trigger.getBoundingClientRect();
        await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] }); // Mouse enters
        await aTimeout(0);
        await sendMouse({ type: 'move', position: [position.x + 500, position.y + 500] }); // Mouse leaves before the openDelay

        await aTimeout(300); // Wait some time to confirm it doesn't trigger
        expect(openSpy.count).to.equal(0);
        document.body.click();
        expect(outsidePointerSpy.count).to.equal(0);
      });

      it('should keep tooltip open when the mouse re-enter before the closeDelay', async function (this: Context) {
        this.retries(3); // This test involves delays, it can be flaky on ci
        element.openDelay = 0;
        await waitForLitRender(element);

        const position = trigger.getBoundingClientRect();
        await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] }); // Mouse enters
        await openSpy.calledOnce();

        await sendMouse({ type: 'move', position: [position.x + 500, position.y + 500] }); // Mouse leaves
        await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] }); // Mouse re-enters before closeDelay

        await aTimeout(300); // Wait some time to confirm it doesn't trigger
        expect(closeSpy.count).to.equal(0);
      });
    });
  });

  describe('attribute usages', () => {
    let tooltipOutlet: HTMLElement;

    beforeEach(async () => {
      await fixture(html`
        <div style="padding: 2rem">
          <sbb-button sbb-tooltip="Tooltip message">Button</sbb-button>
        </div>
      `);
      trigger = document.querySelector('sbb-button')!;
      element = document.querySelector('.sbb-overlay-outlet sbb-tooltip')!;
      tooltipOutlet = document.querySelector('.sbb-overlay-outlet')!;
      openSpy = new EventSpy(SbbTooltipElement.events.open, element);
      closeSpy = new EventSpy(SbbTooltipElement.events.close, element);
    });

    it('should link the tooltip to the trigger', async () => {
      expect(element.trigger!.localName).to.equal(trigger.localName);
      expect(trigger.ariaDescribedByElements).contains(element);

      const position = trigger.getBoundingClientRect();
      await sendMouse({ type: 'move', position: [position.x + 10, position.y + 10] });

      await openSpy.calledOnce();
      expect(element).to.match(':state(state-opened)');
    });

    it('should delete the tooltip if attribute is removed', async () => {
      expect(trigger.ariaDescribedByElements).not.to.be.null;

      trigger.removeAttribute('sbb-tooltip');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(tooltipOutlet!.children).to.be.empty;
      expect(trigger.ariaDescribedByElements).to.be.null;
    });

    it('should delete the tooltip if the trigger is removed', async () => {
      trigger.remove();
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(tooltipOutlet!.children).to.be.empty;
    });

    it('should update tooltip message', async () => {
      trigger.setAttribute('sbb-tooltip', 'new message');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(element.textContent).to.be.equal('new message');
    });

    it('should setup the tooltip outlet', async () => {
      expect(tooltipOutlet).to.exist;
      expect(document.querySelectorAll('.sbb-overlay-outlet').length).to.equal(1);
      expect(tooltipOutlet!.childElementCount).to.equal(1);
      expect(tooltipOutlet!.children[0].localName).to.equal('sbb-tooltip');
    });
  });

  describe('attribute usages - delay attributes', () => {
    beforeEach(async () => {
      await fixture(html`
        <div style="padding: 2rem">
          <sbb-button
            sbb-tooltip="Tooltip message"
            sbb-tooltip-open-delay="300"
            sbb-tooltip-close-delay="300"
            >Button</sbb-button
          >
        </div>
      `);
      trigger = document.querySelector('sbb-button')!;
      element = document.querySelector('.sbb-overlay-outlet sbb-tooltip')!;
    });

    it('should have the delays set', async () => {
      expect(element.openDelay).to.be.equal(300);
      expect(element.closeDelay).to.be.equal(300);
    });

    it('should update delays on attribute changes', async () => {
      trigger.setAttribute('sbb-tooltip-open-delay', '0');
      trigger.setAttribute('sbb-tooltip-close-delay', '0');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(element.openDelay).to.be.equal(0);
      expect(element.closeDelay).to.be.equal(0);

      trigger.setAttribute('sbb-tooltip-open-delay', '1000');
      trigger.setAttribute('sbb-tooltip-close-delay', '500');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(element.openDelay).to.be.equal(1000);
      expect(element.closeDelay).to.be.equal(500);
    });

    it('should not update delays if the sbb-tooltip attribute is removed', async () => {
      trigger.removeAttribute('sbb-tooltip');
      trigger.setAttribute('sbb-tooltip-open-delay', '0');
      trigger.setAttribute('sbb-tooltip-close-delay', '0');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(element.openDelay).to.be.equal(300);
      expect(element.closeDelay).to.be.equal(300);
    });

    it('should reset delays if attributes are removed', async () => {
      trigger.removeAttribute('sbb-tooltip-open-delay');
      trigger.removeAttribute('sbb-tooltip-close-delay');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(element.openDelay).to.be.equal(0);
      expect(element.closeDelay).to.be.equal(0);
    });
  });

  describe('attribute usages - position', () => {
    beforeEach(async () => {
      await fixture(html`
        <div style="padding: 2rem">
          <sbb-button
            sbb-tooltip="Tooltip message"
            sbb-tooltip-positions="inline-end, inline-start, block-start"
          >
            Button
          </sbb-button>
        </div>
      `);
      trigger = document.querySelector('sbb-button')!;
      element = document.querySelector('.sbb-overlay-outlet sbb-tooltip')!;
    });

    it('should set positions property', async () => {
      expect(element.positions).to.be.eql(['inline-end', 'inline-start', 'block-start']);
    });

    it('should set position CSS vars', async () => {
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'inline-end',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal('inline-start, block-start');

      trigger.setAttribute('sbb-tooltip-positions', 'top');
      await aTimeout(50); // wait for the MutationObserver to trigger
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'top',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal(defaultPositionTryFallbacks);
    });

    it('should update position CSS vars', async () => {
      trigger.setAttribute('sbb-tooltip-positions', 'top, right');
      await aTimeout(50); // wait for the MutationObserver to trigger

      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'top',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal('right');
    });

    it('should reset position CSS vars', async () => {
      trigger.removeAttribute('sbb-tooltip-positions');
      await aTimeout(50); // wait for the MutationObserver to trigger
      expect(element.positions).to.be.eql([]);
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        defaultPositionArea,
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal(defaultPositionTryFallbacks);
    });
  });

  describe('positions property', () => {
    beforeEach(async () => {
      await fixture(html`
        <div style="padding: 2rem">
          <sbb-button id="test-id">Button</sbb-button>
          <sbb-tooltip trigger="test-id">Test</sbb-tooltip>
        </div>
      `);
      element = document.querySelector('sbb-tooltip')!;
    });

    it('should not set CSS vars by default', async () => {
      expect(element.positions).to.be.eql([]);
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        defaultPositionArea,
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal(defaultPositionTryFallbacks);
    });

    it('should set CSS vars', async () => {
      element.positions = ['block-start', 'inline-end', 'inline-start'];
      await waitForLitRender(element);

      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'block-start',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal('inline-end, inline-start');
    });

    it('should parse comma-separated attribute', async () => {
      element.setAttribute('positions', 'top, right');
      await waitForLitRender(element);

      expect(element.positions).to.be.eql(['top', 'right']);
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'top',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal('right');
    });

    it('should parse a comma-separated string assigned to the property', async () => {
      element.positions = 'top, right, bottom';
      await waitForLitRender(element);

      expect(element.positions).to.be.eql(['top', 'right', 'bottom']);
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'top',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal('right, bottom');
    });

    it('should accept a single position as string', async () => {
      element.positions = 'inline-end';
      await waitForLitRender(element);

      expect(element.positions).to.be.eql(['inline-end']);
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'inline-end',
      );
    });

    it('should reset CSS vars when assigning an empty string', async () => {
      element.positions = 'top, right';
      await waitForLitRender(element);
      element.positions = '';
      await waitForLitRender(element);

      expect(element.positions).to.be.empty;
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        defaultPositionArea,
      );
    });

    it('should fall back to tooltipPositions of the trigger', async () => {
      const triggerEl = document.querySelector('sbb-button') as HTMLElement & {
        tooltipPositions?: string[];
      };
      triggerEl.tooltipPositions = ['inline-end', 'inline-start'];
      element.trigger = null;
      await waitForLitRender(element);
      element.trigger = triggerEl;
      await waitForLitRender(element);

      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'inline-end',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal('inline-start');

      element.positions = ['top'];
      await waitForLitRender(element);
      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        'top',
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal(defaultPositionTryFallbacks);
    });

    it('should reset CSS vars', async () => {
      element.positions = ['top', 'right'];
      await waitForLitRender(element);
      element.positions = null;
      await waitForLitRender(element);

      expect(getComputedStyle(element).getPropertyValue('--sbb-overlay-position-area')).to.be.equal(
        defaultPositionArea,
      );
      expect(
        getComputedStyle(element).getPropertyValue('--sbb-overlay-position-try-fallbacks'),
      ).to.be.equal(defaultPositionTryFallbacks);
    });
  });

  describe('attribute usages - disabled', () => {
    beforeEach(async () => {
      await fixture(html`<sbb-button sbb-tooltip="Tooltip message">Button</sbb-button>`);
      trigger = document.querySelector('sbb-button')!;
      element = document.querySelector('.sbb-overlay-outlet sbb-tooltip')!;
    });

    it('should disable tooltip', async () => {
      trigger.setAttribute('sbb-tooltip-disabled', '');
      await aTimeout(50); // wait for the MutationObserver to trigger

      element.open();
      expect(element.isOpen).to.equal(false);
    });

    it('should enabled by removing sbb-tooltip-disabled attribute', async () => {
      trigger.setAttribute('sbb-tooltip-disabled', '');
      await aTimeout(50); // wait for the MutationObserver to trigger

      trigger.removeAttribute('sbb-tooltip-disabled');
      await aTimeout(50); // wait for the MutationObserver to trigger

      element.open();
      expect(element.isOpen).to.equal(true);
    });
  });
});
