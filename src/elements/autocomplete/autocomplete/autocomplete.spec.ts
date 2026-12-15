import { assert, aTimeout, expect } from '@open-wc/testing';
import { sendKeys, sendMouse } from '@web/test-runner-commands';
import { repeat } from 'lit/directives/repeat.js';
import { html } from 'lit/static-html.js';
import type { Context } from 'mocha';
import { type SinonSpy, spy } from 'sinon';

import { fixture, tabKey } from '../../core/testing/private.ts';
import { EventSpy, waitForLitRender } from '../../core/testing.ts';
import { isSafari } from '../../core.ts';
import { SbbFormFieldElement } from '../../form-field.ts';
import { SbbOptionElement } from '../../option.ts';
import type { SbbAutocompleteButtonElement } from '../autocomplete-button/autocomplete-button.component.ts';

import { SbbAutocompleteElement } from './autocomplete.component.ts';

import '../../autocomplete.ts';

describe(`sbb-autocomplete`, () => {
  let element: SbbAutocompleteElement, formField: SbbFormFieldElement, input: HTMLInputElement;

  describe('basic', () => {
    beforeEach(async () => {
      formField = await fixture(html`
        <sbb-form-field>
          <input />
          <sbb-autocomplete id="myAutocomplete">
            <sbb-option id="option-1" value="1">1</sbb-option>
            <sbb-option id="option-2" value="2">2</sbb-option>
            <sbb-option id="option-3" value="3">3</sbb-option>
          </sbb-autocomplete>
        </sbb-form-field>
        <button>Use this for backdrop click</button>
      `);
      input = formField.querySelector<HTMLInputElement>('input')!;
      element = formField.querySelector<SbbAutocompleteElement>('sbb-autocomplete')!;
    });

    it('renders and sets the correct attributes', () => {
      assert.instanceOf(formField, SbbFormFieldElement);
      assert.instanceOf(element, SbbAutocompleteElement);

      expect(element).not.to.have.attribute('autocomplete-origin-borderless');

      expect(input).to.have.attribute('autocomplete', 'off');
      expect(input).to.have.attribute('role', 'combobox');
      expect(input).to.have.attribute('aria-autocomplete', 'list');
      expect(input).to.have.attribute('aria-haspopup', 'listbox');
      expect(input.ariaControlsElements).to.include(element);
      expect(input).to.have.attribute('aria-expanded', 'false');
    });

    it('removes attributes on trigger disconnection', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

      // We have to move the input out of the form field as the default trigger fallback is the input inside a form field.
      input.remove();
      formField.parentElement?.appendChild(input);
      element.trigger = input;

      // In order to test the removal of data-expanded, we need to open the autocomplete first
      element.open();
      await openSpy.calledOnce();

      // Remove trigger to update configuration after removal
      element.trigger = null;
      await waitForLitRender(element);

      expect(input).not.to.have.attribute('autocomplete');
      expect(input).not.to.have.attribute('role');
      expect(input).not.to.have.attribute('aria-autocomplete');
      expect(input).not.to.have.attribute('aria-haspopup');
      expect(input).not.to.have.attribute('aria-controls');
      expect(input).not.to.have.attribute('aria-expanded');
      expect(input).not.to.have.attribute('data-expanded');
    });

    it('should have form-field as origin when not defined otherwise', async () => {
      expect(element.originElement).to.be.equal(
        formField.shadowRoot?.querySelector?.('#overlay-anchor'),
      );
    });

    it('opens and closes with mouse and keyboard', async function (this: Context) {
      // Flaky on WebKit
      this.retries(3);
      const beforeOpenSpy = new EventSpy(SbbAutocompleteElement.events.beforeopen, element);
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const beforeCloseSpy = new EventSpy(SbbAutocompleteElement.events.beforeclose, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

      input.focus();

      await beforeOpenSpy.calledOnce();
      expect(beforeOpenSpy.count).to.be.equal(1);

      await openSpy.calledOnce();
      expect(openSpy.count).to.be.equal(1);
      expect(input).to.have.attribute('aria-expanded', 'true');
      expect(input).to.match('[data-expanded]');
      expect(element).to.match(':popover-open');

      await sendKeys({ press: 'Escape' });
      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);
      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);
      expect(input).to.have.attribute('aria-expanded', 'false');
      expect(input).not.to.match('[data-expanded]');
      expect(element).not.to.match(':popover-open');

      await sendKeys({ press: 'ArrowDown' });
      await beforeOpenSpy.calledTimes(2);
      expect(beforeOpenSpy.count).to.be.equal(2);
      await openSpy.calledTimes(2);
      expect(openSpy.count).to.be.equal(2);
      expect(input).to.have.attribute('aria-expanded', 'true');
      expect(input).to.match('[data-expanded]');

      await sendKeys({ press: tabKey });
      await beforeCloseSpy.calledTimes(2);
      expect(beforeCloseSpy.count).to.be.equal(2);
      await closeSpy.calledTimes(2);
      expect(closeSpy.count).to.be.equal(2);
      expect(input).to.have.attribute('aria-expanded', 'false');
      expect(input).not.to.match('[data-expanded]');

      input.click();
      await beforeOpenSpy.calledTimes(3);
      expect(beforeOpenSpy.count).to.be.equal(3);
      await openSpy.calledTimes(3);
      expect(openSpy.count).to.be.equal(3);
      expect(input).to.have.attribute('aria-expanded', 'true');
      expect(input).to.match('[data-expanded]');

      // Simulate backdrop click
      await sendMouse({ type: 'click', position: [formField.offsetWidth + 25, 25] });

      await beforeCloseSpy.calledTimes(3);
      expect(beforeCloseSpy.count).to.be.equal(3);
      await closeSpy.calledTimes(3);
      expect(closeSpy.count).to.be.equal(3);
      expect(input).to.have.attribute('aria-expanded', 'false');
      expect(element).not.to.match('[data-expanded]');
    });

    it('deactivates later disabled options when already active', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

      input.focus();
      await openSpy.calledOnce();

      await sendKeys({ press: 'ArrowDown' });
      const optOne = element.querySelector<SbbOptionElement>('#option-1')!;

      expect(optOne).to.match(':state(active)');
      optOne.disabled = true;
      await waitForLitRender(element);

      expect(optOne).not.to.match(':state(active)');
    });

    it('ignores later removed option', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const optOne = element.querySelector<SbbOptionElement>('#option-1')!;
      const optTwo = element.querySelector<SbbOptionElement>('#option-2')!;
      const optThree = element.querySelector<SbbOptionElement>('#option-3')!;

      input.focus();
      await openSpy.calledOnce();
      await sendKeys({ press: 'ArrowDown' });

      expect(optOne).to.match(':state(active)');

      optOne.remove();
      optTwo.remove();
      await waitForLitRender(element);

      await sendKeys({ press: 'ArrowDown' });
      expect(optThree).to.match(':state(active)');
    });

    it('opens and closes with non-zero animation duration', async function (this: Context) {
      (globalThis as { disableAnimation?: boolean }).disableAnimation = false;

      element.style.setProperty('--sbb-options-panel-animation-duration', '1ms');
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

      input.focus();

      await openSpy.calledOnce();
      expect(input).to.have.attribute('aria-expanded', 'true');

      await sendKeys({ press: 'Escape' });
      await closeSpy.calledOnce();

      expect(input).to.have.attribute('aria-expanded', 'false');
    });

    it('select by mouse', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const optionSelectedSpy = new EventSpy(SbbOptionElement.events.optionselected);
      const inputEventSpy = new EventSpy('input', input);
      const changeEventSpy = new EventSpy('change', input);
      const inputAutocompleteSpy = new EventSpy('inputAutocomplete', input);
      const optTwo = element.querySelector<SbbOptionElement>('#option-2')!;

      input.focus();
      await openSpy.calledOnce();

      const optTwoPositionRect = optTwo.getBoundingClientRect();

      await sendMouse({
        type: 'click',
        position: [
          Math.round(optTwoPositionRect.x + window.scrollX + optTwoPositionRect.width / 2),
          Math.round(optTwoPositionRect.y + window.scrollY + optTwoPositionRect.height / 2),
        ],
      });
      await waitForLitRender(element);

      expect(inputEventSpy.count, 'input events').to.be.equal(1);
      expect(changeEventSpy.count, 'change events').to.be.equal(1);
      expect(inputAutocompleteSpy.count, 'inputAutocomplete events').to.be.equal(1);
      expect(optionSelectedSpy.count, 'option selected events').to.be.equal(1);
      expect(optionSelectedSpy.firstEvent!.target).to.have.property('id', 'option-2');
      expect(document.activeElement).to.be.equal(input);
    });

    it('opens and select with keyboard', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);
      const optionSelectedSpy = new EventSpy(SbbOptionElement.events.optionselected);
      const inputEventSpy = new EventSpy('input', input);
      const changeEventSpy = new EventSpy('change', input);
      const inputAutocompleteSpy = new EventSpy('inputAutocomplete', input);
      const optOne = element.querySelector<SbbOptionElement>('#option-1');
      const optTwo = element.querySelector<SbbOptionElement>('#option-2');
      const keydownSpy = new EventSpy('keydown', input);

      input.focus();
      await openSpy.calledOnce();
      expect(openSpy.count).to.be.equal(1);

      await sendKeys({ press: 'ArrowDown' });
      await sendKeys({ press: 'ArrowDown' });
      await waitForLitRender(element);
      expect(optOne).not.to.match(':state(active)');
      expect(optOne).not.to.have.attribute('selected');
      expect(optTwo).to.match(':state(active)');
      expect(optTwo).not.to.have.attribute('selected');
      expect(input.ariaActiveDescendantElement).to.be.equal(optTwo);

      await sendKeys({ press: 'Enter' });
      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);
      expect(keydownSpy.lastEvent?.defaultPrevented).to.be.true;

      expect(optTwo).not.to.match(':state(active)');
      expect(optTwo).to.have.attribute('selected');
      expect(inputEventSpy.count).to.be.equal(1);
      expect(changeEventSpy.count).to.be.equal(1);
      expect(inputAutocompleteSpy.count).to.be.equal(1);
      expect(optionSelectedSpy.count).to.be.equal(1);
      expect(input).to.have.attribute('aria-expanded', 'false');
      expect(input.ariaActiveDescendantElement).to.be.null;
    });

    describe('autoActiveFirstOption', () => {
      function assertActiveOption(option: SbbOptionElement): void {
        expect(option).to.match(':state(active)');
        expect(option).not.to.have.attribute('selected');
        expect(input.ariaActiveDescendantElement).to.be.equal(option);
      }

      function assertInactiveOption(option: SbbOptionElement): void {
        expect(option).not.to.match(':state(active)');
        expect(option).not.to.have.attribute('selected');
        expect(input.ariaActiveDescendantElement).not.to.be.equal(option);
      }

      beforeEach(async () => {
        element.autoActiveFirstOption = true;
        await waitForLitRender(element);
      });

      it('updates on open', async () => {
        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        const optOne = element.querySelector<SbbOptionElement>('#option-1')!;

        input.focus();
        await openSpy.calledOnce();

        assertActiveOption(optOne);
      });

      it('updates on new option', async () => {
        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

        input.focus();
        await openSpy.calledOnce();

        const newOption = document.createElement('sbb-option');
        newOption.id = 'option-4';
        newOption.value = '4';
        newOption.textContent = 'Option 4';
        element.prepend(newOption);
        await waitForLitRender(element);

        assertActiveOption(newOption);
      });

      it('updates on newly disabled option', async () => {
        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        const optOne = element.querySelector<SbbOptionElement>('#option-1')!;
        const optTwo = element.querySelector<SbbOptionElement>('#option-2')!;

        input.focus();
        await openSpy.calledOnce();

        assertActiveOption(optOne);
        assertInactiveOption(optTwo);

        optOne.disabled = true;
        await waitForLitRender(element);

        assertInactiveOption(optOne);
        assertActiveOption(optTwo);

        optOne.disabled = false;
        await waitForLitRender(element);

        assertActiveOption(optOne);
        assertInactiveOption(optTwo);
      });

      it('updates on activating autoActiveFirstOption at any time', async () => {
        element.autoActiveFirstOption = false;

        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        const optOne = element.querySelector<SbbOptionElement>('#option-1')!;

        input.focus();
        await openSpy.calledOnce();

        assertInactiveOption(optOne);

        element.autoActiveFirstOption = true;
        await waitForLitRender(element);

        assertActiveOption(optOne);
      });
    });

    describe('autoSelectActiveOption', () => {
      let openSpy: EventSpy<Event>,
        changeEventSpy: EventSpy<Event>,
        inputEventSpy: EventSpy<Event>,
        inputAutocompleteSpy: EventSpy<Event>;
      let optOne: SbbOptionElement, optTwo: SbbOptionElement;

      beforeEach(async () => {
        openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        changeEventSpy = new EventSpy('change', input);
        inputEventSpy = new EventSpy('input', input);
        inputAutocompleteSpy = new EventSpy('inputAutocomplete', input);
        optOne = element.querySelector<SbbOptionElement>('#option-1')!;
        optTwo = element.querySelector<SbbOptionElement>('#option-2')!;

        element.autoSelectActiveOption = true;
        await waitForLitRender(element);
      });

      it('should open and select with arrow keys only', async () => {
        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);

        // Set the pending selection
        expect(optOne).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optOne);
        expect(input).to.have.attribute('aria-expanded', 'true');
        expect(optOne).not.to.have.attribute('selected');
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);
        expect(optOne).not.to.match(':state(active)');
        expect(optTwo).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optTwo);
        expect(input).to.have.attribute('aria-expanded', 'true');
        expect(optTwo).not.to.have.attribute('selected');
        expect(input.value).to.be.equal('2');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('2');
        expect(optTwo).to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);
        expect(openSpy.count).to.be.equal(1);
        expect(document.activeElement?.localName).not.to.be.equal('input'); // Ensure the focus is not trapped
      });

      it('should reset pending selection on user input', async () => {
        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);

        // Set the pending selection
        expect(optOne).to.match(':state(active)');
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: 'a' });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('1a');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(1);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('1a');
        expect(optOne).not.to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(0);
      });

      it('should ignore pending selection when an option is clicked', async () => {
        input.focus();
        await openSpy.calledOnce();

        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);

        // Set the pending selection
        expect(optOne).to.match(':state(active)');
        expect(optOne).not.to.have.attribute('selected');
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        optTwo.click();
        await waitForLitRender(element);
        expect(optTwo).to.have.attribute('selected');
        expect(input.value).to.be.equal('2');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);
      });

      it('should not select if "autoActiveFirstOption"', async () => {
        element.autoActiveFirstOption = true;
        await waitForLitRender(element);

        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        // Should not select if the option is active because of the 'autoActiveFirstOption'
        expect(optOne).to.match(':state(active)');
        expect(optOne).not.to.have.attribute('selected');
        expect(input.value).to.be.equal('');

        // Instead, user interactions should pend select
        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);
        expect(optOne).not.to.match(':state(active)');
        expect(optOne).not.to.have.attribute('selected');
        expect(optTwo).to.match(':state(active)');
        expect(optTwo).not.to.have.attribute('selected');
        expect(input.value).to.be.equal('2');
      });

      it('should work in combination with "requireSelection"', async () => {
        element.requireSelection = true;
        await waitForLitRender(element);

        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);
        await waitForLitRender(element);

        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);

        expect(optOne).to.match(':state(active)');
        expect(input.value).to.be.equal(optOne.value);
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal(optOne.value);
        expect(optOne).to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);
      });
    });

    describe('autoSelectActiveOptionOnBlur', () => {
      let openSpy: EventSpy<Event>,
        changeEventSpy: EventSpy<Event>,
        inputEventSpy: EventSpy<Event>,
        inputAutocompleteSpy: EventSpy<Event>;
      let optOne: SbbOptionElement, optTwo: SbbOptionElement;

      beforeEach(async () => {
        openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        changeEventSpy = new EventSpy('change', input);
        inputEventSpy = new EventSpy('input', input);
        inputAutocompleteSpy = new EventSpy('inputAutocomplete', input);
        optOne = element.querySelector<SbbOptionElement>('#option-1')!;
        optTwo = element.querySelector<SbbOptionElement>('#option-2')!;

        element.autoSelectActiveOptionOnBlur = true;
        element.autoActiveFirstOption = true;
        await waitForLitRender(element);
      });

      it('should select active option on blur', async () => {
        input.focus();
        await sendKeys({ type: 'a' });
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        await waitForLitRender(element);

        expect(optOne).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optOne);
        expect(input).to.have.attribute('aria-expanded', 'true');
        expect(optOne).not.to.have.attribute('selected');
        expect(input.value).to.be.equal('a');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('1');
        expect(optOne).to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(2);
        expect(inputEventSpy.count).to.be.equal(2);
        expect(inputAutocompleteSpy.count).to.be.equal(1);
        expect(openSpy.count).to.be.equal(1);
        expect(document.activeElement?.localName).not.to.be.equal('input'); // Ensure the focus is not trapped
      });

      it('should do nothing if input is empty', async () => {
        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);
        await waitForLitRender(element);

        expect(optOne).to.match(':state(active)');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('');
        expect(optOne).not.to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);
      });

      it('should ignore auto-selection when an option is clicked', async () => {
        input.focus();
        input.value = 'a';
        await openSpy.calledOnce();
        await waitForLitRender(element);

        expect(optOne).to.match(':state(active)');
        expect(optOne).not.to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        optTwo.click();
        await waitForLitRender(element);
        expect(optTwo).to.have.attribute('selected');
        expect(input.value).to.be.equal('2');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('2');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);

        input.focus();
        await openSpy.calledTimes(2);
        await waitForLitRender(element);
        expect(optOne).to.match(':state(active)');

        // Ensure that the active option is not auto-selected without any previous user interaction
        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('2');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);
      });

      it('should work in combination with "requireSelection"', async () => {
        element.requireSelection = true;
        await waitForLitRender(element);

        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);
        await waitForLitRender(element);

        await sendKeys({ type: 'a' });
        await waitForLitRender(element);

        expect(optOne).to.match(':state(active)');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputAutocompleteSpy.count).to.be.equal(0);

        await sendKeys({ press: tabKey });
        await waitForLitRender(element);
        expect(input.value).to.be.equal('1');
        expect(optOne).to.have.attribute('selected');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputAutocompleteSpy.count).to.be.equal(1);
      });
    });

    describe('requireSelection', () => {
      let openSpy: EventSpy<Event>, changeEventSpy: EventSpy<Event>, inputEventSpy: EventSpy<Event>;

      beforeEach(async () => {
        openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        changeEventSpy = new EventSpy('change', input);
        inputEventSpy = new EventSpy('input', input);
        element.requireSelection = true;
        await waitForLitRender(element);
      });

      it('should clear input if user types without selecting any option', async () => {
        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'a' });
        expect(input.value).to.be.equal('a');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(1);
        await sendKeys({ press: tabKey });
        expect(input.value).to.be.equal('');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(2);

        await aTimeout(0);
        expect(element).to.match(':state(state-closed)');
      });

      it('should clear input if user navigates with keyboard without selecting any option', async () => {
        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ArrowDown' });
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);
        await sendKeys({ press: tabKey });
        expect(input.value).to.be.equal('');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(0);

        await aTimeout(0);
        expect(element).to.match(':state(state-closed)');
      });

      it('should clear input if user types and navigates without selecting any option', async () => {
        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'a' });
        await sendKeys({ press: 'ArrowDown' });
        expect(input.value).to.be.equal('a');
        expect(changeEventSpy.count).to.be.equal(0);
        expect(inputEventSpy.count).to.be.equal(1);
        await sendKeys({ press: tabKey });
        expect(input.value).to.be.equal('');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(2);

        await aTimeout(0);
        expect(element).to.match(':state(state-closed)');
      });

      it('should not clear input with mouse selection', async () => {
        const optTwo = element.querySelector<SbbOptionElement>('#option-2')!;

        input.focus();
        await openSpy.calledOnce();

        const positionRect = optTwo.getBoundingClientRect();

        await sendMouse({
          type: 'click',
          position: [
            Math.round(positionRect.x + window.scrollX + positionRect.width / 2),
            Math.round(positionRect.y + window.scrollY + positionRect.height / 2),
          ],
        });
        await waitForLitRender(element);

        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        await sendKeys({ press: tabKey });
        expect(input.value).to.be.equal('2');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);

        await aTimeout(0);
        expect(element).to.match(':state(state-closed)');
      });

      it('should not clear input with keyboard selection', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);
        const optOne = element.querySelector<SbbOptionElement>('#option-1');

        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ArrowDown' });
        await waitForLitRender(element);
        expect(optOne).to.match(':state(active)');
        expect(optOne).not.to.have.attribute('selected');
        expect(input.ariaActiveDescendantElement).to.be.equal(optOne);

        await sendKeys({ press: 'Enter' });
        await closeSpy.calledOnce();
        expect(closeSpy.count).to.be.equal(1);
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);

        await aTimeout(0);
        expect(element).to.match(':state(state-closed)');
      });

      it('should not clear input if user select than opens and closes the panel', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'Enter' });
        await waitForLitRender(element);
        await closeSpy.calledOnce();
        expect(closeSpy.count).to.be.equal(1);
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);

        element.open();
        await openSpy.calledTimes(2);
        expect(openSpy.count).to.be.equal(2);
        element.close();
        await closeSpy.calledTimes(2);
        expect(closeSpy.count).to.be.equal(2);
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
      });

      it('should clear input if user types after selection', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await openSpy.calledOnce();
        expect(openSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'Enter' });
        await waitForLitRender(element);

        await closeSpy.calledOnce();
        expect(closeSpy.count).to.be.equal(1);
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);
        await sendKeys({ press: 'a' });
        expect(openSpy.count).to.be.equal(2);
        expect(inputEventSpy.count).to.be.equal(2);
        await sendKeys({ press: tabKey });
        expect(input.value).to.be.equal('');
        expect(changeEventSpy.count).to.be.equal(2);
        expect(inputEventSpy.count).to.be.equal(3);

        await aTimeout(0);
        expect(element).to.match(':state(state-closed)');
      });

      it('should emit events if user manually clears the input after selection', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await openSpy.calledOnce();

        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'Enter' });
        await waitForLitRender(element);

        await closeSpy.calledOnce();
        expect(input.value).to.be.equal('1');
        expect(changeEventSpy.count).to.be.equal(1);
        expect(inputEventSpy.count).to.be.equal(1);

        await sendKeys({ press: 'ControlOrMeta+Backspace' });
        await sendKeys({ press: tabKey });
        expect(input.value).to.be.equal('');
        expect(changeEventSpy.count).to.be.equal(2);
        expect(inputEventSpy.count).to.be.equal(3);
      });
    });

    it('should not close on disabled option click', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const optOne = element.querySelector<SbbOptionElement>('#option-1')!;
      optOne.disabled = true;

      input.focus();
      await openSpy.calledOnce();

      optOne.click();

      await aTimeout(0);
      expect(element).to.match(':state(state-opened)');
    });

    it('should stay closed when disabled', async () => {
      input.toggleAttribute('disabled', true);

      input.focus();
      await waitForLitRender(element);
      expect(input).to.have.attribute('aria-expanded', 'false');

      input.click();
      await waitForLitRender(element);
      expect(input).to.have.attribute('aria-expanded', 'false');

      await sendKeys({ press: 'ArrowDown' });
      await waitForLitRender(element);
      expect(input).to.have.attribute('aria-expanded', 'false');
    });

    it('close panel when input is disabled', async () => {
      const beforeOpenSpy = new EventSpy(SbbAutocompleteElement.events.beforeopen, element);
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const beforeCloseSpy = new EventSpy(SbbAutocompleteElement.events.beforeclose, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

      input.focus();

      await beforeOpenSpy.calledOnce();
      expect(beforeOpenSpy.count).to.be.equal(1);
      await openSpy.calledOnce();
      expect(openSpy.count).to.be.equal(1);
      expect(input).to.have.attribute('aria-expanded', 'true');
      expect(input).to.match('[data-expanded]');
      expect(element).to.match(':popover-open');

      input.toggleAttribute('disabled', true);

      await beforeCloseSpy.calledOnce();
      expect(beforeCloseSpy.count).to.be.equal(1);
      await closeSpy.calledOnce();
      expect(closeSpy.count).to.be.equal(1);
      expect(input).to.have.attribute('aria-expanded', 'false');
      expect(input).not.to.match('[data-expanded]');
      expect(element).not.to.match(':popover-open');
    });

    it('should stay closed when readonly', async () => {
      input.toggleAttribute('readonly', true);

      input.focus();
      await waitForLitRender(element);
      expect(input).to.have.attribute('aria-expanded', 'false');

      input.click();
      await waitForLitRender(element);
      expect(input).to.have.attribute('aria-expanded', 'false');

      await sendKeys({ press: 'ArrowDown' });
      await waitForLitRender(element);
      expect(input).to.have.attribute('aria-expanded', 'false');
    });

    describe('window focus restoration', () => {
      // Simulates the window losing the focus while the trigger is focused.
      // The trigger stays the active element of the document, like in a real browser.
      const blurWindow = (): void => {
        input.dispatchEvent(new FocusEvent('blur'));
        window.dispatchEvent(new FocusEvent('blur'));
      };

      it('does not reopen when focus is restored after the window lost focus', async () => {
        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await openSpy.calledOnce();

        blurWindow();
        await closeSpy.calledOnce();

        // Simulate the browser restoring the focus when the window becomes active again
        window.dispatchEvent(new FocusEvent('focus'));
        input.dispatchEvent(new FocusEvent('focus'));
        await aTimeout(1);
        expect(openSpy.count).to.be.equal(1);
        expect(element).to.match(':state(state-closed)');

        // A subsequent intentional focus should open the panel again
        input.blur();
        input.focus();
        await openSpy.calledTimes(2);
        expect(element).to.match(':state(state-opened)');
      });

      it('opens on focus if the focus was not restored after the window regained focus', async () => {
        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await openSpy.calledOnce();

        blurWindow();
        await closeSpy.calledOnce();

        // Window regains focus without restoring the focus on the trigger
        window.dispatchEvent(new FocusEvent('focus'));
        await aTimeout(0);

        input.dispatchEvent(new FocusEvent('focus'));
        await openSpy.calledTimes(2);
        expect(element).to.match(':state(state-opened)');
      });

      it('does not reopen when focus is restored to a trigger inside a shadow root', async () => {
        const host = await fixture(html`<div></div>`);
        host.attachShadow({ mode: 'open' }).innerHTML = `
          <sbb-form-field>
            <input />
            <sbb-autocomplete>
              <sbb-option value="1">1</sbb-option>
            </sbb-autocomplete>
          </sbb-form-field>
        `;
        element = host.shadowRoot!.querySelector('sbb-autocomplete')!;
        input = host.shadowRoot!.querySelector('input')!;
        await waitForLitRender(element);

        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await openSpy.calledOnce();

        blurWindow();
        await closeSpy.calledOnce();

        window.dispatchEvent(new FocusEvent('focus'));
        input.dispatchEvent(new FocusEvent('focus'));
        await aTimeout(1);
        expect(openSpy.count).to.be.equal(1);
        expect(element).to.match(':state(state-closed)');
      });
    });

    it('does not open if prevented', async () => {
      const beforeOpenSpy = new EventSpy(SbbAutocompleteElement.events.beforeopen, element);

      element.addEventListener(SbbAutocompleteElement.events.beforeopen, (ev) =>
        ev.preventDefault(),
      );
      element.open();

      await beforeOpenSpy.calledOnce();
      expect(beforeOpenSpy.count).to.be.equal(1);
      await waitForLitRender(element);

      expect(element).to.match(':state(state-closed)');
    });

    it('does not close if prevented', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const beforeCloseSpy = new EventSpy(SbbAutocompleteElement.events.beforeclose, element);

      element.open();
      await openSpy.calledOnce();
      await waitForLitRender(element);

      element.addEventListener(SbbAutocompleteElement.events.beforeclose, (ev) =>
        ev.preventDefault(),
      );
      element.close();

      await beforeCloseSpy.calledOnce();
      await waitForLitRender(element);

      expect(element).to.match(':state(state-opened)');
    });

    it('opens when new options are slotted', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

      input.focus();

      await openSpy.calledOnce();
      expect(input).to.have.attribute('aria-expanded', 'true');

      // Remove all the options
      element.querySelectorAll('sbb-option').forEach((option) => option.remove());

      // Should close automatically
      await closeSpy.calledOnce();
      expect(input).to.have.attribute('aria-expanded', 'false');

      // Add a new option
      const newOption = document.createElement('sbb-option');
      newOption.setAttribute('value', 'value');
      element.append(newOption);

      // Should open automatically
      await openSpy.calledTimes(2);
      expect(input).to.have.attribute('aria-expanded', 'true');
    });

    it('stays closed when option count increases', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

      input.focus();
      await openSpy.calledOnce();
      expect(input).to.have.attribute('aria-expanded', 'true');

      element.close();
      await closeSpy.calledOnce();

      // Add a new option
      const newOption = document.createElement('sbb-option');
      newOption.setAttribute('value', 'value');
      element.append(newOption);
      await waitForLitRender(element);

      // Should stay close
      await openSpy.calledOnce();
      expect(input).to.have.attribute('aria-expanded', 'false');
    });

    it('recalculate position when option list changes', async () => {
      // Set up the autocomplete to the bottom of the page and add a listener on it which removes every option except the first one.
      formField.parentElement?.style.setProperty('inset-block-end', '2rem');
      formField.parentElement?.style.setProperty('inset-inline-start', '2rem');
      formField.parentElement?.style.setProperty('position', 'absolute');
      formField.parentElement?.style.setProperty('max-width', 'calc(100% - 4rem)');
      const optFn = (): void => {
        element
          .querySelectorAll('sbb-option')
          .forEach((option, index) => index !== 0 && option.remove());
      };

      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      input.addEventListener('input', optFn);
      input.focus();
      await openSpy.calledOnce();
      expect(input).to.have.attribute('aria-expanded', 'true');
      const panel = element.shadowRoot!.querySelector('.sbb-option-panel__overlay')!;
      const anchor = formField.shadowRoot!.querySelector('#overlay-anchor')!;
      const container = element.shadowRoot!.querySelector('.sbb-option-panel__overlay-container')!;
      const offset = parseFloat(getComputedStyle(container).paddingBlockEnd);
      const panelRect1 = panel.getBoundingClientRect();
      expect(element).to.match(':state(options-panel-position-above)');
      expect(panelRect1.bottom).to.be.closeTo(anchor.getBoundingClientRect().top - offset, 1);

      // Simulate the options' removal and check again position
      await sendKeys({ press: 'a' });
      await aTimeout(30);
      const panelRect2 = panel.getBoundingClientRect();
      expect(element).to.match(':state(options-panel-position-above)');
      expect(panelRect2.height).to.be.lessThan(panelRect1.height);
      expect(panelRect2.top).to.be.greaterThan(panelRect1.top);
      expect(panelRect2.bottom).to.be.closeTo(anchor.getBoundingClientRect().top - offset, 1);

      // Clean up env
      element.close();
      input.removeEventListener('input', optFn);
      formField.parentElement?.style.setProperty('inset-block-end', '');
      formField.parentElement?.style.setProperty('inset-inline-start', '');
      formField.parentElement?.style.setProperty('position', '');
      formField.parentElement?.style.setProperty('max-width', '');
    });

    it('should sync form-field size change', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

      element.open();
      await waitForLitRender(element);
      await openSpy.calledOnce();

      formField.size = 's';
      await waitForLitRender(element);

      expect(element.size).to.be.equal('s');
    });

    it('should open above if forced to', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      element.position = 'above';
      await waitForLitRender(element);

      element.open();
      await waitForLitRender(element);
      await openSpy.calledOnce();

      expect(element).to.match(':state(options-panel-position-above)');
    });

    it('should open below if forced to', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

      // Move the form field to the bottom of the page
      formField.style = 'position: static; inset-block-end: 2rem';
      element.position = 'below';
      await waitForLitRender(element);

      element.open();
      await waitForLitRender(element);
      await openSpy.calledOnce();

      expect(element).to.match(':state(options-panel-position-below)');
    });

    describe('interrupting opening and closing with non-zero animation duration', () => {
      beforeEach(() => {
        (globalThis as { disableAnimation?: boolean }).disableAnimation = false;
        element.style.setProperty('--sbb-options-panel-animation-duration', '100ms');
      });

      it('should close autocomplete when closing during opening', async function (this: Context) {
        // Flaky on WebKit
        this.retries(3);

        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        element.open();
        await waitForLitRender(element);
        expect(element).to.match(':state(state-opening)');
        element.close();

        await closeSpy.calledOnce();
        expect(element.isOpen).to.be.false;
      });

      it('should close autocomplete when closing during opening with Escape key', async function (this: Context) {
        // Flaky on WebKit
        this.retries(3);

        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await waitForLitRender(element);
        expect(element).to.match(':state(state-opening)');
        await sendKeys({ press: 'Escape' });

        await closeSpy.calledOnce();
        expect(element.isOpen).to.be.false;
      });

      it('should close autocomplete when closing during opening with Tab key', async function (this: Context) {
        // Flaky on WebKit
        this.retries(3);

        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        input.focus();
        await waitForLitRender(element);
        expect(element).to.match(':state(state-opening)');
        await sendKeys({ press: tabKey });

        await closeSpy.calledOnce();
        expect(element.isOpen).to.be.false;
      });

      it('should open autocomplete again when opening during closing', async function (this: Context) {
        // Flaky on WebKit
        this.retries(3);

        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

        input.focus();
        await openSpy.calledOnce();

        element.close();
        await waitForLitRender(element);
        expect(element).to.match(':state(state-closing)');
        element.open();

        await openSpy.calledTimes(2);
        expect(element.isOpen).to.be.true;
      });

      it('should open autocomplete again when opening during closing by arrow press on input', async function (this: Context) {
        // Flaky on WebKit
        this.retries(3);

        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);

        input.focus();
        await openSpy.calledOnce();

        element.close();
        await waitForLitRender(element);
        expect(element).to.match(':state(state-closing)');
        await sendKeys({ press: 'ArrowDown' });

        await openSpy.calledTimes(2);
        expect(element.isOpen).to.be.true;
      });
    });
  });

  describe('with actions', () => {
    let optOne: SbbOptionElement,
      optTwo: SbbOptionElement,
      optThree: SbbOptionElement,
      actionOneOne: SbbAutocompleteButtonElement,
      actionTwoOne: SbbAutocompleteButtonElement,
      actionTwoTwo: SbbAutocompleteButtonElement;

    beforeEach(async () => {
      formField = await fixture(html`
        <sbb-form-field>
          <input />
          <sbb-autocomplete id="myAutocomplete">
            <sbb-autocomplete-row id="option-row-1">
              <sbb-option value="1" id="option-1">1</sbb-option>
              <sbb-autocomplete-button id="action-1-1"></sbb-autocomplete-button>
            </sbb-autocomplete-row>
            <sbb-autocomplete-row id="option-row-2">
              <sbb-option value="2" id="option-2">2</sbb-option>
              <sbb-autocomplete-button id="action-2-1"></sbb-autocomplete-button>
              <sbb-autocomplete-button id="action-2-2"></sbb-autocomplete-button>
            </sbb-autocomplete-row>
            <sbb-option id="option-3" value="3">3</sbb-option>
          </sbb-autocomplete>
        </sbb-form-field>
        <button>Use this for backdrop click</button>
      `);
      input = formField.querySelector<HTMLInputElement>('input')!;
      element = formField.querySelector<SbbAutocompleteElement>('sbb-autocomplete')!;
      optOne = element.querySelector<SbbOptionElement>('#option-1')!;
      optTwo = element.querySelector<SbbOptionElement>('#option-2')!;
      optThree = element.querySelector<SbbOptionElement>('#option-3')!;
      actionOneOne = element.querySelector<SbbAutocompleteButtonElement>('#action-1-1')!;
      actionTwoOne = element.querySelector<SbbAutocompleteButtonElement>('#action-2-1')!;
      actionTwoTwo = element.querySelector<SbbAutocompleteButtonElement>('#action-2-2')!;
    });

    it('selects the option on click', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);
      const optionSelectedSpy = new EventSpy(SbbOptionElement.events.optionselected);

      input.focus();
      await openSpy.calledOnce();

      optOne.click();
      await closeSpy.calledOnce();

      expect(optionSelectedSpy.count).to.be.equal(1);
      expect(optOne).to.have.attribute('selected');
      expect(input.value).to.be.equal('1');
    });

    it('clicking an action emits click and does not close the panel', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);
      const actionClickSpy = new EventSpy('click', actionOneOne);

      input.focus();
      await openSpy.calledOnce();
      actionOneOne.click();

      expect(actionClickSpy.count).to.be.equal(1);
      expect(closeSpy.count).to.be.equal(0);
      expect(element).to.match(':state(state-opened)');
      expect(optOne).not.to.have.attribute('selected');
    });

    describe('keyboard navigation', () => {
      beforeEach(async () => {
        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        input.focus();
        await openSpy.calledOnce();
      });

      it('ArrowDown/ArrowUp navigate between options only', async () => {
        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' });
        expect(optTwo).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optTwo);

        await sendKeys({ press: 'ArrowUp' });
        expect(optTwo).not.to.match(':state(active)');
        expect(optOne).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optOne);
      });

      it('ArrowRight/ArrowLeft do nothing on an option without actions', async () => {
        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' }); // optThree, no row/actions

        await sendKeys({ press: 'ArrowRight' });
        expect(optThree).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optThree);
      });

      it('ArrowRight moves to the action(s), ArrowLeft moves back to the option', async () => {
        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' }); // optTwo, has 2 actions

        await sendKeys({ press: 'ArrowRight' });
        expect(optTwo).not.to.match(':state(active)');
        expect(actionTwoOne).to.match(':state(focus-visible)');
        expect(input.ariaActiveDescendantElement).to.be.equal(actionTwoOne);

        await sendKeys({ press: 'ArrowRight' });
        expect(actionTwoOne).not.to.match(':state(focus-visible)');
        expect(actionTwoTwo).to.match(':state(focus-visible)');
        expect(input.ariaActiveDescendantElement).to.be.equal(actionTwoTwo);

        // should wrap back to option
        await sendKeys({ press: 'ArrowRight' });
        expect(actionTwoTwo).not.to.match(':state(focus-visible)');
        expect(optTwo).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optTwo);

        await sendKeys({ press: 'ArrowLeft' });
        expect(optTwo).not.to.match(':state(active)');
        expect(actionTwoTwo).to.match(':state(focus-visible)');
        expect(input.ariaActiveDescendantElement).to.be.equal(actionTwoTwo);
      });

      it('ArrowRight then ArrowDown moves to the next option and resets the column', async () => {
        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' }); // optTwo
        await sendKeys({ press: 'ArrowRight' }); // action-2-1

        await sendKeys({ press: 'ArrowDown' }); // optThree
        expect(actionTwoOne).not.to.match(':state(focus-visible)');
        expect(optThree).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optThree);
      });

      it('ArrowRight then close resets the active column', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);

        await sendKeys({ press: 'ArrowDown' }); // optOne
        await sendKeys({ press: 'ArrowRight' }); // action-1-1
        expect(actionOneOne).to.match(':state(focus-visible)');

        await sendKeys({ press: 'Escape' });
        await closeSpy.calledOnce();
        expect(actionOneOne).not.to.match(':state(focus-visible)');
        expect(input.ariaActiveDescendantElement).to.be.null;

        const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
        input.focus();
        await sendKeys({ press: 'ArrowDown' });
        await openSpy.calledOnce();

        await sendKeys({ press: 'ArrowDown' });
        expect(optOne).to.match(':state(active)');
        expect(input.ariaActiveDescendantElement).to.be.equal(optOne);
      });

      it('Enter on an option selects it and closes the panel', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);
        const optionSelectedSpy = new EventSpy(SbbOptionElement.events.optionselected);

        await sendKeys({ press: 'ArrowDown' }); // optOne
        await sendKeys({ press: 'Enter' });
        await closeSpy.calledOnce();

        expect(optionSelectedSpy.count).to.be.equal(1);
        expect(optOne).to.have.attribute('selected');
      });

      it('Enter on a focused action clicks it and keeps the panel open', async () => {
        const closeSpy = new EventSpy(SbbAutocompleteElement.events.close, element);
        const actionClickSpy = new EventSpy('click', actionOneOne);

        await sendKeys({ press: 'ArrowDown' }); // optOne
        await sendKeys({ press: 'ArrowRight' }); // action-1-1
        await sendKeys({ press: 'Enter' });
        await actionClickSpy.calledOnce();

        expect(closeSpy.count).to.be.equal(0);
        expect(optOne).not.to.have.attribute('selected');
        expect(element).to.match(':state(state-opened)');
      });
    });
  });

  describe('trigger connection', () => {
    beforeEach(async () => {
      const root = await fixture(
        html`<div>
          <sbb-autocomplete trigger="autocomplete-trigger">
            <sbb-option id="option-1" value="1">1</sbb-option>
          </sbb-autocomplete>
          <input id="autocomplete-trigger" />
        </div>`,
      );
      formField = root.querySelector('sbb-form-field')!;
      input = root.querySelector('input')!;
      element = root.querySelector('sbb-autocomplete')!;
    });

    it('should return trigger', async () => {
      expect(element.trigger).to.be.equal(input);
    });

    it('should have trigger as origin when not defined', async () => {
      expect(element.originElement).to.be.equal(input);
    });

    it('updates trigger connected by id', async () => {
      input.id = '';
      await waitForLitRender(element);
      expect(input.ariaHasPopup).to.be.null;
      expect(element.trigger).to.be.null;

      input.id = 'autocomplete-trigger';
      await waitForLitRender(element);
      expect(input.ariaHasPopup).not.to.be.null;
      expect(element.trigger).to.be.equal(input);
    });

    it('accepts trigger as HTML Element', async () => {
      input.id = '';
      await waitForLitRender(element);
      expect(input.ariaHasPopup).to.be.null;
      expect(element.trigger).to.be.null;

      element.trigger = input;
      await waitForLitRender(element);
      expect(input.ariaHasPopup).not.to.be.null;
      expect(element.trigger).to.be.equal(input);
    });

    it('allows removing the trigger', async () => {
      expect(input.ariaHasPopup).not.to.be.null;
      expect(element.trigger).to.be.equal(input);

      element.trigger = null;
      await waitForLitRender(element);
      expect(input.ariaHasPopup).to.be.null;
      expect(element.trigger).to.be.null;
    });
  });

  describe('origin connection', () => {
    let origin: HTMLElement, root: HTMLElement;
    beforeEach(async () => {
      root = await fixture(
        html`<div>
          <sbb-autocomplete trigger="autocomplete-trigger" origin="autocomplete-origin">
            <sbb-option id="option-1" value="1">1</sbb-option>
          </sbb-autocomplete>
          <div id="autocomplete-origin">Origin 1</div>
          <div id="autocomplete-origin-2">Origin 2</div>
          <input id="autocomplete-trigger" />
          <input id="autocomplete-trigger-2" />
        </div>`,
      );
      element = root.querySelector('sbb-autocomplete')!;
      input = root.querySelector('input#autocomplete-trigger')!;
      origin = root.querySelector('div#autocomplete-origin')!;
    });

    it('updates origin connected by id', async () => {
      origin.id = '';
      await waitForLitRender(element);
      expect(element.originElement).to.be.equal(input);

      origin.id = 'autocomplete-origin';
      await waitForLitRender(element);
      expect(element.originElement).to.be.equal(origin);
    });

    it('accepts origin as HTML Element', async () => {
      origin.id = '';
      await waitForLitRender(element);
      expect(element.originElement).to.be.equal(input);

      element.origin = origin;
      await waitForLitRender(element);
      expect(element.originElement).to.be.equal(origin);
    });

    it('allows resetting the origin', async () => {
      expect(element.originElement).to.be.equal(origin);

      element.origin = null;
      await waitForLitRender(element);
      expect(element.originElement).to.be.equal(input);
    });

    it('supports moving the origin when opened', async () => {
      const origin2 = root.querySelector<HTMLDivElement>('#autocomplete-origin-2')!;

      // Open autocomplete
      input.click();
      expect(element.isOpen).to.be.true;
      const offsetTopOrigin1 = element
        .shadowRoot!.querySelector<HTMLDivElement>('.sbb-option-panel__overlay')!
        .getBoundingClientRect().top;

      element.origin = origin2;
      await waitForLitRender(element);

      expect(
        element
          .shadowRoot!.querySelector<HTMLDivElement>('.sbb-option-panel__overlay')!
          .getBoundingClientRect().top,
      ).to.be.greaterThan(offsetTopOrigin1);
    });

    it('supports moving the trigger which acts as origin when opened', async () => {
      // Open autocomplete
      input.click();
      expect(element.isOpen).to.be.true;
      const offsetTopOrigin1 = element
        .shadowRoot!.querySelector<HTMLDivElement>('.sbb-option-panel__overlay')!
        .getBoundingClientRect().top;

      // Set origin to null and swap trigger
      element.origin = null;
      await waitForLitRender(element);
      expect(element.trigger).to.be.equal(input);

      element.trigger = root.querySelector<HTMLInputElement>('#autocomplete-trigger-2')!;
      await waitForLitRender(element);
      expect(element.trigger!.id).to.be.equal(element.originElement!.id);

      const offsetTop2 = element
        .shadowRoot!.querySelector<HTMLDivElement>('.sbb-option-panel__overlay')!
        .getBoundingClientRect().top;
      expect(Math.round(offsetTop2)).to.be.greaterThan(Math.round(offsetTopOrigin1));
    });
  });

  describe('with complex value', () => {
    let optionSelectedSpy: SinonSpy;

    beforeEach(async () => {
      optionSelectedSpy = spy();
      formField = await fixture(
        html`<sbb-form-field>
          <label>Autocomplete</label>
          <input />
          <sbb-autocomplete
            @optionselected=${(e: Event) => optionSelectedSpy(e)}
            .displayWith=${(o: { property: string; otherProperty: string }) => o.property}
          >
            <sbb-option .value=${{ property: 'Option 1', otherProperty: 'hello' }}>
              Option 1
            </sbb-option>
            <sbb-option .value=${{ property: 'Option 2', otherProperty: 'hello' }}>
              Option 2
            </sbb-option>
            <sbb-option .value=${{ property: 'Option 3', otherProperty: 'hello' }}>
              Option 3
            </sbb-option>
          </sbb-autocomplete>
        </sbb-form-field>`,
      );
      element = formField.querySelector('sbb-autocomplete')!;
      input = formField.querySelector('input')!;
    });

    it('should select value', async () => {
      // Open autocomplete
      input.click();
      expect(element.isOpen).to.be.true;

      const option1 = element.querySelector('sbb-option')!;
      expect(option1.value).to.deep.equal({
        property: 'Option 1',
        otherProperty: 'hello',
      });
      option1.click();

      expect(input.value).to.be.equal('Option 1');
      expect(optionSelectedSpy).to.have.been.calledOnce;
      expect(optionSelectedSpy.firstCall.args[0].target.value).to.deep.equal({
        property: 'Option 1',
        otherProperty: 'hello',
      });
    });
  });

  it('should handle focus when options are in a scroll area', async () => {
    formField = await fixture(html`
      <sbb-form-field>
        <input />
        <sbb-autocomplete>
          ${repeat(
            new Array(30),
            (_, index) => html`<sbb-option value="option-${index}">Option ${index}</sbb-option>`,
          )}
        </sbb-autocomplete>
      </sbb-form-field>
      <input id="after-autocomplete" />
    `);
    input = formField.querySelector<HTMLInputElement>('input')!;
    element = formField.querySelector<SbbAutocompleteElement>('sbb-autocomplete')!;

    await sendKeys({ press: tabKey });
    expect(document.activeElement).to.be.equal(input);
    expect(element.isOpen).to.be.true;

    // In real browser, the focus would land in the scroll area of the options panel.
    // In Headless mode, this doesn't seem to happen.
    // Due to this fact, this test would also be green without the fix (tabindex=0).
    // We keep the test for consistency.
    await sendKeys({ press: tabKey });
    expect(document.activeElement).to.be.equal(
      formField.parentElement!.querySelector<HTMLInputElement>('input#after-autocomplete'),
    );
  });

  if (!isSafari) {
    // This test causes all other tests to timeout in Safari
    // TODO: Figure out what's happening
    it('should reposition on changing amount of options', async () => {
      formField = await fixture(html`
        <sbb-form-field>
          <input />
          <sbb-autocomplete>
            <sbb-option>Option 1</sbb-option>
          </sbb-autocomplete>
        </sbb-form-field>
      `);
      input = formField.querySelector<HTMLInputElement>('input')!;
      element = formField.querySelector<SbbAutocompleteElement>('sbb-autocomplete')!;
      const option = element.querySelector('sbb-option')!;

      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      element.open();
      await openSpy.calledOnce();

      formField.style.marginBlockStart = `${document.documentElement.clientHeight - formField.clientHeight - option.clientHeight - 20}px`;
      // Trigger reposition
      window.dispatchEvent(new Event('resize'));
      expect(element).to.match(':state(options-panel-position-below)');

      const option2 = document.createElement('sbb-option');
      option2.textContent = 'Option 2';
      element.appendChild(option2);
      await aTimeout(30);
      expect(element).to.match(':state(options-panel-position-above)');
    });
  }

  describe('form submission', () => {
    let form: HTMLFormElement, submitSpy: EventSpy<SubmitEvent>;

    beforeEach(async () => {
      form = await fixture(html`
        <form @submit=${(e: SubmitEvent) => e.preventDefault()}>
          <sbb-form-field>
            <input name="test-input" />
            <sbb-autocomplete>
              <sbb-option value="option-1">Option 1</sbb-option>
            </sbb-autocomplete>
          </sbb-form-field>
        </form>
      `);
      formField = form.querySelector<SbbFormFieldElement>('sbb-form-field')!;
      input = form.querySelector<HTMLInputElement>('input')!;
      element = form.querySelector<SbbAutocompleteElement>('sbb-autocomplete')!;

      submitSpy = new EventSpy('submit', form);
    });

    it('should submit form on Enter press when not interacting with autocomplete', async () => {
      // Focus input and open autocomplete
      input.focus();
      expect(element.isOpen).to.be.true;
      expect(document.activeElement).to.be.equal(input);

      // Press Enter to submit form
      await sendKeys({ press: 'Enter' });
      await submitSpy.calledOnce();

      expect(submitSpy.count).to.be.equal(1);
    });

    it('should avoid submitting form on Enter press when autocomplete is opened', async () => {
      // Focus input and open autocomplete
      input.focus();
      expect(element.isOpen).to.be.true;
      expect(document.activeElement).to.be.equal(input);

      // Interact with autocomplete
      await sendKeys({ press: 'ArrowDown' });

      // Press Enter to submit form
      await sendKeys({ press: 'Enter' });
      await aTimeout(10);

      expect(submitSpy.count).to.be.equal(0);
    });
  });

  describe('with optgroup', () => {
    beforeEach(async () => {
      formField = await fixture(html`
        <sbb-form-field>
          <input />
          <sbb-autocomplete>
            <sbb-optgroup label="Group 1">
              <sbb-option id="option-1" value="1">1</sbb-option>
              <sbb-option id="option-2" value="2">2</sbb-option>
            </sbb-optgroup>
          </sbb-autocomplete>
        </sbb-form-field>
      `);
      input = formField.querySelector<HTMLInputElement>('input')!;
      element = formField.querySelector<SbbAutocompleteElement>('sbb-autocomplete')!;
    });

    it('should recalculate position when options in optgroup change', async () => {
      const openSpy = new EventSpy(SbbAutocompleteElement.events.open, element);
      const slotChangeSpy = new EventSpy('ɵoptgroupslotchange', element, { capture: true });
      const options = Array.from(element.querySelectorAll('sbb-option'));
      element.autoActiveFirstOption = true;

      input.focus();
      await openSpy.calledOnce();
      expect(options[0]).to.match(':state(active)');
      options[0].remove();
      await waitForLitRender(element);

      expect(slotChangeSpy.count).to.be.equal(1);
      expect(options[1]).to.match(':state(active)');
    });
  });
});
