import { ResizeController } from '@lit-labs/observers/resize-controller.js';
import {
  type CSSResultGroup,
  html,
  isServer,
  type PropertyDeclaration,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';
import { ref } from 'lit/directives/ref.js';

import {
  forceType,
  getOptionPanelAnchor,
  idReference,
  isEventOnElement,
  isZeroAnimationDuration,
  popoverResetStyles,
  removeAriaComboBoxAttributes,
  SbbEscapableOverlayController,
  SbbNegativeMixin,
  SbbOpenCloseBaseElement,
  SbbOverlayPositionController,
  SbbPropertyWatcherController,
  scrollbarStyles,
  syncOptionPanelPosition,
} from '../../core.ts';
import type { SbbFormFieldElement } from '../../form-field/form-field/form-field.component.ts';
import { optionPanelStyles, type SbbOptionBaseElement } from '../../option.pure.ts';

import style from './autocomplete-base-element.scss?inline';

// TODO(breaking-change): The base class will no longer be needed once the autocomplete-grid is deleted in the next major release. Merge this in the main class.

export class SbbInputAutocompleteEvent<T> extends Event {
  private readonly _option: SbbOptionBaseElement<T>;

  public get option(): SbbOptionBaseElement<T> {
    return this._option;
  }

  public constructor(option: SbbOptionBaseElement<T>) {
    super('inputAutocomplete', { bubbles: true, composed: true });
    this._option = option;
  }
}

/**
 * Base class for autocomplete components.
 *
 * @event {Event} change - The change event is fired on the autocomplete's trigger when the user modifies the element's value. Unlike the input event, the change event is not necessarily fired for each alteration to an element's value.
 * @event {InputEvent} input - The input event fires  on the autocomplete's trigger when the value has been changed as a direct result of a user action.
 * @deprecated Will be inlined into autocompelte with next major release.
 */
export abstract class SbbAutocompleteBaseElement<T = string> extends SbbNegativeMixin(
  SbbOpenCloseBaseElement,
) {
  public static override styles: CSSResultGroup = [
    popoverResetStyles,
    scrollbarStyles,
    optionPanelStyles,
    unsafeCSS(style),
  ];

  /**
   * The element where the autocomplete will attach.
   * If not set, as fallback there are two elements which can act as origin with following priority order:
   * 1. `sbb-form-field` if it is an ancestor.
   * 2. trigger element if set.
   *
   * For attribute usage, provide an id reference.
   */
  @idReference()
  @property()
  public accessor origin: HTMLElement | null = null;

  /**
   * The input element that will trigger the autocomplete opening.
   * By default, the autocomplete will open on focus, click, input or `ArrowDown` keypress of the 'trigger' element.
   * If not set, will search for the first 'input' child of a 'sbb-form-field' ancestor.
   *
   * For attribute usage, provide an id reference.
   */
  @idReference()
  @property()
  public accessor trigger: HTMLInputElement | null = null;

  /** Whether the icon space is preserved when no icon is set. */
  @forceType()
  @property({ attribute: 'preserve-icon-space', reflect: true, type: Boolean })
  public accessor preserveIconSpace: boolean = false;

  /** Whether the first option is automatically activated when the autocomplete is opened. */
  @forceType()
  @property({ attribute: 'auto-active-first-option', type: Boolean })
  public accessor autoActiveFirstOption: boolean = false;

  /** Function that maps an option's control value to its display value in the trigger. */
  @property({ attribute: false })
  public accessor displayWith: ((value: T) => string) | null = null;

  /**
   * Size variant, either s (lean theme default) or m (standard theme default).
   * When placed inside an `<sbb-form-field>`, the size is inherited from the form field.
   */
  @property({ reflect: true }) public accessor size: 's' | 'm' | null = null;

  /** Whether the active option should be selected as the user is navigating. */
  @forceType()
  @property({ attribute: 'auto-select-active-option', type: Boolean })
  public accessor autoSelectActiveOption: boolean = false;

  /**
   * When enabled, the active option is automatically selected on blur.
   * This is an experimental feature. It might be subject to changes.
   */
  @forceType()
  @property({ attribute: 'auto-select-active-option-on-blur', type: Boolean })
  public accessor autoSelectActiveOptionOnBlur: boolean = false;

  /**
   * Whether the user is required to make a selection when they're interacting with the
   * autocomplete. If the user moves away from the autocomplete without selecting an option from
   * the list, the value will be reset. If the user opens the panel and closes it without
   * interacting or selecting a value, the initial value will be kept.
   */
  @forceType()
  @property({ attribute: 'require-selection', type: Boolean })
  public accessor requireSelection: boolean = false;

  /**
   * The position of the autocomplete panel relative to the trigger.
   * @default 'auto'
   */
  @property()
  public accessor position: 'auto' | 'above' | 'below' = 'auto';

  /** Returns the element where the autocomplete overlay is attached to. */
  public get originElement(): HTMLElement | null {
    return (
      this.origin ??
      this.closest?.('sbb-form-field')?.shadowRoot?.querySelector?.('#overlay-anchor') ??
      this.trigger ??
      null
    );
  }

  /** Returns the trigger element. */
  public get triggerElement(): HTMLInputElement | null {
    return this._triggerElement ?? null;
  }
  private _triggerElement?: HTMLInputElement | null;

  /** @deprecated */
  protected get overlayId(): string {
    return this.id;
  }

  /** @deprecated */
  protected generatedId: string = '';
  protected activeOption: SbbOptionBaseElement<T> | null = null;
  protected pendingAutoSelectedOption: SbbOptionBaseElement<T> | null = null;
  private _resizeObserver = new ResizeController(this, {
    target: null,
    skipInitial: true,
    // This is an IIFE, because we need to keep track of the timeout state
    // for debouncing the resize callbacks.
    callback: (() => {
      let timeoutId: ReturnType<typeof setTimeout>;
      return () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (this.state !== 'closed') {
            this._updateOverlayPosition();
          }
        }, 10);
      };
    })(),
  });
  /** Listens to the changes on the `disabled` or `readonly` attribute of the trigger. */
  private _triggerAttributeObserver = !isServer
    ? new MutationObserver((mutations: MutationRecord[]): void => {
        const input = mutations[0].target as HTMLInputElement;
        if (input.hasAttribute('disabled') || input.hasAttribute('readonly')) {
          this.close();
        }
      })
    : null;
  private _overlay!: HTMLElement;
  private _overlayPositionController = new SbbOverlayPositionController(this, {
    shrink: true,
    onPositionChange: (position) =>
      syncOptionPanelPosition(this, this._connectedOriginElement, position),
  });
  private _connectedOriginElement?: HTMLElement;
  private _triggerAbortController!: AbortController;
  private _openPanelEventsController!: AbortController;
  private _isPointerDownEventOnMenu: boolean = false;
  private _escapableOverlayController = new SbbEscapableOverlayController(this);
  private _optionsCount = 0;
  private _previousElements?: Element[];

  /** Whether the next focus of the trigger is a restoration after the window regains focus. */
  private _skipNextFocus = false;

  /** Tracks input from keyboard. */
  private _lastUserInput: string | null = null;

  /** If true, the 'change' event source is an option selection or a 'requireSelection' field cleanup */
  private _isCustomChangeEvent = false;

  protected abstract get options(): SbbOptionBaseElement<T>[];

  public constructor() {
    super();
    this.addEventListener?.('optionselected', (e: Event) => this.onOptionSelected(e));
    this.addEventListener?.('ɵoptgroupslotchange', () => this._handleSlotchange(), {
      capture: true,
    });
    this.addController(
      new SbbPropertyWatcherController(
        this,
        () => this.closest<SbbFormFieldElement>('sbb-form-field'),
        {
          negative: (e) => {
            this.negative = e.negative;
            this.syncNegative();
          },
          borderless: (e) => this.toggleState('option-panel-origin-borderless', e.borderless),
        },
      ),
    );
  }

  protected abstract syncNegative(): void;
  protected abstract setTriggerAttributes(element: HTMLInputElement): void;
  protected abstract openedPanelKeyboardInteraction(event: KeyboardEvent): void;
  protected abstract selectByKeyboard(event: KeyboardEvent): void;
  protected abstract setNextActiveOption(event?: KeyboardEvent): void;
  protected abstract resetActiveElement(): void;

  /** Opens the autocomplete. */
  public open(): void {
    if (
      this.state === 'opening' ||
      this.state === 'opened' ||
      !this._overlay ||
      this.options.length === 0 ||
      this._readonly() ||
      !this.dispatchBeforeOpenEvent()
    ) {
      return;
    }

    this.showPopover?.();
    this.state = 'opening';
    this.triggerElement?.toggleAttribute('data-expanded', true);
    const originElement = this.originElement;
    if (!originElement) {
      throw new Error(
        'Cannot find the origin element. Please specify a valid element or check the usage of the "origin" property from the documentation',
      );
    }
    this._updateOverlayPosition(originElement);
    this._setNextActiveOptionIfAutoActiveFirstOption();
    this._attachOpenPanelEvents();
    this._escapableOverlayController.connect();

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `opened` state.
    if (this._isZeroAnimationDuration()) {
      this._handleOpening();
    }
  }

  /** Closes the autocomplete. */
  public close(): void {
    if (this.state === 'closing' || this.state === 'closed' || !this.dispatchBeforeCloseEvent()) {
      return;
    }

    // A 'pending selection' is confirmed on panel close
    if (this.pendingAutoSelectedOption) {
      this.pendingAutoSelectedOption.selected = true;
      this._setValueAndDispatchEvents(this.pendingAutoSelectedOption, true);
    }

    this.state = 'closing';
    this.triggerElement?.removeAttribute('data-expanded');
    this._openPanelEventsController.abort();
    if (this.originElement) {
      this._resizeObserver.unobserve(this.originElement);
    }

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `closed` state.
    if (this._isZeroAnimationDuration()) {
      this._handleClosing();
    }
  }

  private _isZeroAnimationDuration(): boolean {
    return isZeroAnimationDuration(this, '--sbb-options-panel-animation-duration');
  }

  public override connectedCallback(): void {
    this.popover = 'manual';
    super.connectedCallback();
    this.tabIndex = -1;

    if (this.hasUpdated) {
      this._componentSetup();
    }
    this.syncNegative();
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has('negative')) {
      this.syncNegative();
    }

    if (changedProperties.has('position')) {
      this.toggleState('forced-position-above', this.position === 'above');
      this.toggleState('forced-position-below', this.position === 'below');
    }

    if (changedProperties.has('autoActiveFirstOption') && this.isOpen) {
      this._setNextActiveOptionIfAutoActiveFirstOption();
    }
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);
    this._componentSetup();
  }

  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    if (changedProperties.has('position') && this.isOpen) {
      this._updateOverlayPosition();
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._triggerElement = null;
    this._triggerAbortController?.abort();
    this._openPanelEventsController?.abort();
  }

  public override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    super.requestUpdate(name, oldValue, options);

    if (isServer || !this.hasUpdated) {
      return;
    }
    if (!name || name === 'trigger') {
      this._configureTrigger();
    } else if ((!name || name === 'origin') && this.isOpen) {
      this._updateOverlayPosition();
    }
  }

  /** When an option is selected, update the input value and close the autocomplete. */
  protected onOptionSelected(event: Event): void {
    const target = event.target as SbbOptionBaseElement<T>;
    this._setValueAndDispatchEvents(target);
    this.close();
  }

  /**
   * A 'pending selection' sets the option value in the input element without emitting events.
   * A 'pending selection' is confirmed when the panel closes. Any other user interaction
   * will reset the pending value.
   */
  protected setPendingSelection(activeOption: SbbOptionBaseElement<T>): void {
    this.pendingAutoSelectedOption = activeOption;
    this._setInputValue(activeOption);
  }

  private _setValueAndDispatchEvents(
    selectedOption: SbbOptionBaseElement<T>,
    preventFocus = false,
  ): void {
    // Deselect the previous options
    this.options
      .filter((option) => option !== selectedOption && option.selected)
      .forEach((option) => (option.selected = false));
    this.pendingAutoSelectedOption = null;

    if (this.triggerElement) {
      this._setInputValue(selectedOption);

      // Manually trigger the change events
      this._isCustomChangeEvent = true;
      this.triggerElement.dispatchEvent(new Event('change', { bubbles: true }));
      this.triggerElement.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));

      // Dispatching the input event changes _lastInput, which should stay empty since there's no keyboard interaction.
      this._lastUserInput = null;

      // Custom input event emitted when input value changes after an option is selected
      this.triggerElement.dispatchEvent(new SbbInputAutocompleteEvent(selectedOption));
      if (!preventFocus) {
        this.triggerElement.focus();
      }
    }
  }

  /** Set the option value within the input element */
  private _setInputValue(option: SbbOptionBaseElement<T>): void {
    if (!this.triggerElement) {
      return;
    }

    // Given a value, returns the string that should be shown within the input.
    const toDisplay = this.displayWith?.(option.value as T) ?? option.value;

    // Set the option value
    // In order to support React onChange event, we have to get the setter and call it.
    // https://github.com/facebook/react/issues/11600#issuecomment-345813130
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setValue.call(this.triggerElement, toDisplay);
  }

  private _handleSlotchange(): void {
    this._highlightOptions(this.triggerElement?.value);

    // It is possible that an element is added that has not been rendered
    // yet and therefore has height 0. Therefore, we also observe the size
    // of all child elements.
    const currentElements = Array.from(this.querySelectorAll('*'));
    this._previousElements?.forEach((e) => this._resizeObserver.unobserve(e));
    this._previousElements = currentElements;
    this._previousElements.forEach((e) => this._resizeObserver.observe(e));

    /**
     * It's possible to filter out options with an opened panel on input change.
     * In this case, the panel's position must be recalculated considering the new option's list.
     */
    if (this.isOpen) {
      this._updateOverlayPosition();
      this._setNextActiveOptionIfAutoActiveFirstOption();

      // If the autocomplete is open and the option count gets to zero, we close the autocomplete.
      if (this._optionsCount > 0 && this.options.length === 0) {
        this.close();
      }
    } else if (
      // If the 'input' is focused and the count of options changes from 0 to > 0,
      // the autocomplete should open automatically.
      document?.activeElement === this.triggerElement &&
      this._optionsCount === 0 &&
      this.options.length > 0
    ) {
      this.open();
    }

    this._optionsCount = this.options.length;
    this.handleOptionChange();
  }

  protected handleOptionChange(): void {}

  private _setNextActiveOptionIfAutoActiveFirstOption(): void {
    if (this.autoActiveFirstOption) {
      this.resetActiveElement();
      this.setNextActiveOption();
    }
  }

  /** The autocomplete should inherit 'readonly' state from the trigger. */
  private _readonly(): boolean {
    return this.triggerElement?.hasAttribute('readonly') ?? false;
  }

  private _componentSetup(): void {
    if (isServer) {
      return;
    }

    this._configureTrigger();
  }

  private _configureTrigger(): void {
    const triggerElement = (this.trigger ??
      this.closest?.('sbb-form-field')?.querySelector('input')) as HTMLInputElement | null;
    if (triggerElement === this.triggerElement) {
      return;
    }

    this._triggerAbortController?.abort();
    removeAriaComboBoxAttributes(this.triggerElement);
    this.triggerElement?.removeAttribute('data-expanded');
    this._triggerElement = triggerElement;

    if (!this.triggerElement) {
      return;
    }

    // As the trigger can be the fallback of the origin, we eventually have to update the position.
    const originElement = this.originElement;
    if (this.triggerElement === originElement && this.isOpen) {
      this._updateOverlayPosition(originElement);
    }

    this._triggerAttributeObserver?.observe(this.triggerElement!, {
      attributes: true,
      attributeFilter: ['disabled', 'readonly'],
    });

    this.setTriggerAttributes(this.triggerElement);
    this._triggerAbortController = new AbortController();

    // If the window loses focus while the trigger is focused, the browser restores the focus
    // on the trigger when the window becomes active again. This focus must not reopen the panel,
    // otherwise it could intercept a click intended for another element (e.g. an input below).
    // The root node is checked, as the trigger can be located inside a shadow root.
    window.addEventListener(
      'blur',
      () => {
        const root = this.triggerElement?.getRootNode() as Document | ShadowRoot | undefined;
        this._skipNextFocus = !!root && root.activeElement === this.triggerElement;
      },
      { signal: this._triggerAbortController.signal },
    );

    // The focus restoration happens right after the window focus. If it did not happen
    // (e.g. focus was moved programmatically in the meantime), the flag must not be kept,
    // otherwise a later intentional focus would not open the panel.
    window.addEventListener('focus', () => setTimeout(() => (this._skipNextFocus = false)), {
      signal: this._triggerAbortController.signal,
    });

    this.triggerElement.addEventListener(
      'focus',
      () => {
        if (!this._skipNextFocus) {
          this.open();
        } else {
          this._skipNextFocus = false;
        }
      },
      { signal: this._triggerAbortController.signal },
    );
    this.triggerElement.addEventListener('click', () => this.open(), {
      signal: this._triggerAbortController.signal,
    });
    this.triggerElement.addEventListener(
      'input',
      (event) => {
        const value: string = (event.target as HTMLInputElement).value;

        // Do not open if the event is triggered via dispatchEvent (e.g. click on timetable-swap-button)
        if (value && event.isTrusted) {
          this.open();
        }
        this._highlightOptions(value);
        this._lastUserInput = value;
        this.pendingAutoSelectedOption = null;
      },
      { signal: this._triggerAbortController.signal },
    );
    this.triggerElement.addEventListener(
      'change',
      (event) => {
        /**
         * In 'requireSelection' mode, we block the native change events and
         * let only pass the ones that come with a valid value (when an option is selected)
         */
        if (this.requireSelection && !this._isCustomChangeEvent) {
          event.stopImmediatePropagation();
        }
        this._isCustomChangeEvent = false;
      },
      { signal: this._triggerAbortController.signal, capture: true },
    );
    this.triggerElement.addEventListener(
      'keydown',
      (event: KeyboardEvent) => this._closedPanelKeyboardInteraction(event),
      {
        signal: this._triggerAbortController.signal,
        // We need key event to run before any other subscription to guarantee a correct
        // interaction with other components (necessary for the 'sbb-chip-group' use case).
        capture: true,
      },
    );

    this.triggerElement.addEventListener(
      'blur',
      (e) => {
        // If the new focus is the autocomplete or inside of it then an option
        // was selected. Therefore, the focus is still on the component.
        if (this.contains(e.relatedTarget as Node)) {
          return;
        }

        // If 'autoSelectActiveOptionOnBlur' is enabled, select the active option on blur
        if (
          this.autoSelectActiveOptionOnBlur &&
          this.activeOption &&
          this._lastUserInput &&
          this.triggerElement?.value
        ) {
          this.activeOption.selected = true;
          this._setValueAndDispatchEvents(this.activeOption, true);
        }

        // Clears the input if there's user interaction without selection (selection clears `_lastUserInput`).
        // A "pending selection" is considered a user interaction.
        if (
          this.requireSelection &&
          this.triggerElement &&
          this._lastUserInput != null &&
          !this.pendingAutoSelectedOption
        ) {
          const setValue = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
          )!.set!;
          setValue.call(this.triggerElement, '');
          this._highlightOptions('');
          this._isCustomChangeEvent = true;
          this.triggerElement.dispatchEvent(new Event('change', { bubbles: true }));
          this.triggerElement.dispatchEvent(
            new InputEvent('input', { bubbles: true, composed: true }),
          );
        }

        this.close();
      },
      { signal: this._triggerAbortController.signal, capture: true },
    );
  }

  /**
   * Connects the overlay to the origin element (anchor) or updates the position,
   * if it is already connected.
   */
  private _updateOverlayPosition(originElement = this.originElement): void {
    // An undefined originElement should only occur in the unlikely event
    // that the autocomplete loses its originElement and triggerElement during an open state.
    if (!originElement) {
      return;
    }
    if (this._connectedOriginElement !== originElement) {
      this._connectedOriginElement = originElement;
      this._overlayPositionController.connect(getOptionPanelAnchor(originElement));
    } else {
      this._overlayPositionController.updatePosition();
    }
  }

  /**
   * On open/close animation end.
   * In rare cases it can be that the animationEnd event is triggered twice.
   * To avoid entering a corrupt state, exit when state is not expected.
   */
  private _onAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'open' && this.state === 'opening') {
      this._handleOpening();
    } else if (event.animationName === 'close' && this.state === 'closing') {
      this._handleClosing();
    }
  }

  private _handleOpening(): void {
    this.state = 'opened';
    if (this.originElement) {
      this._resizeObserver.observe(this.originElement);
    }
    this.triggerElement?.setAttribute('aria-expanded', 'true');
    this.dispatchOpenEvent();
  }

  private _handleClosing(): void {
    this.state = 'closed';
    this.hidePopover?.();
    this._overlayPositionController.disconnect();
    this._connectedOriginElement = undefined;
    this.triggerElement?.setAttribute('aria-expanded', 'false');

    this.resetActiveElement();
    this._overlay.scrollTop = 0;
    this._escapableOverlayController.disconnect();
    this.dispatchCloseEvent();
  }

  private _attachOpenPanelEvents(): void {
    this._openPanelEventsController = new AbortController();

    // Close autocomplete on backdrop click
    window.addEventListener('pointerdown', (ev) => this._pointerDownListener(ev), {
      signal: this._openPanelEventsController.signal,
    });
    window.addEventListener('pointerup', (ev) => this._closeOnBackdropClick(ev), {
      signal: this._openPanelEventsController.signal,
    });

    this.addEventListener(
      'ɵdisabledchange',
      () => {
        if (this.activeOption?.disabled) {
          this.resetActiveElement();
        }
        this._setNextActiveOptionIfAutoActiveFirstOption();
      },
      {
        signal: this._openPanelEventsController.signal,
      },
    );

    // Keyboard interactions
    this.triggerElement?.addEventListener(
      'keydown',
      (event: KeyboardEvent) => this.openedPanelKeyboardInteraction(event),
      {
        signal: this._openPanelEventsController.signal,
        // We need key event to run before any other subscription to guarantee a correct
        // interaction with other components (necessary for the 'sbb-chip-group' use case).
        capture: true,
      },
    );
  }

  // Check if the pointerdown event target is triggered on the menu.
  private _pointerDownListener = (event: PointerEvent): void => {
    this._isPointerDownEventOnMenu = isEventOnElement(this._overlay, event);
  };

  // If the click is outside the autocomplete, closes the panel.
  private _closeOnBackdropClick = (event: PointerEvent): void => {
    if (
      !this._isPointerDownEventOnMenu &&
      !isEventOnElement(this._overlay, event) &&
      !isEventOnElement(this.originElement, event)
    ) {
      this.close();
    }
  };

  private _closedPanelKeyboardInteraction(event: KeyboardEvent): void {
    if (this.state === 'opening' || this.state === 'opened') {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        this.open();
        break;
    }
  }

  /** Highlight the searched text on the options. */
  private _highlightOptions(searchTerm?: string): void {
    if (searchTerm === null || searchTerm === undefined) {
      return;
    }
    this.options.forEach((option) => option.highlight(searchTerm));
  }

  protected override render(): TemplateResult {
    // Scroll areas without containing an interactive element will receive focus when tabbing through the document.
    // If there are a lot of options and when pressing tab key, the scroll area on sbb-autocomplete__options gets focus.
    // As elements inside the panel should never get focus, we have to avoid that by setting tabindex=-1.
    return html`
      <div class="sbb-option-panel__overlay-container">
        <div
          class="sbb-option-panel__overlay ${
            this.negative ? 'sbb-scrollbar-negative' : 'sbb-scrollbar'
          }"
          @animationend=${this._onAnimationEnd}
          ${ref((overlayRef?: Element) => (this._overlay = overlayRef as HTMLElement))}
        >
          <slot @slotchange=${this._handleSlotchange}></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementEventMap {
    inputAutocomplete: SbbInputAutocompleteEvent<any>;
  }
}
