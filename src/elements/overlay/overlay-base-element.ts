import { type CSSResultGroup, isServer, type PropertyDeclaration, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import {
  forceType,
  i18nDialog,
  idReference,
  popoverResetStyles,
  removeAriaOverlayTriggerProperties,
  SbbEscapableOverlayController,
  SbbFocusTrapController,
  SbbInertController,
  SbbLanguageController,
  sbbLiveAnnouncer,
  SbbNegativeMixin,
  SbbOpenCloseBaseElement,
  SbbScrollController,
  screenReaderOnlyStyles,
  setAriaOverlayTriggerProperties,
} from '../core.ts';

const overlayResultMap = new WeakMap<HTMLElement, any>();

export class SbbOverlayCloseEvent<T = any> extends Event {
  /**
   * The result associated with the closed overlay.
   * This is either the result assigned to the `closeTarget` via
   * `assignOverlayResult` / `assignDialogResult` or the value of the
   * corresponding close attribute on the `closeTarget`
   * (e.g. sbb-overlay-close="my-result" or sbb-dialog-close="my-result").
   */
  public readonly result: T | null;

  /**
   * The element that was used to close the overlay/dialog, i.e. the element that the
   * user clicked on that had the close attribute.
   * Empty if closed programmatically or via Escape press.
   */
  public readonly closeTarget: HTMLElement | null;

  public constructor(
    name: string,
    {
      cancelable,
      closeAttribute,
      closeTarget,
      result,
    }: { cancelable?: boolean; closeAttribute: string; closeTarget?: HTMLElement; result?: any },
  ) {
    super(name, { cancelable });
    this.result =
      result ??
      (!closeTarget
        ? null
        : (overlayResultMap.get(closeTarget) ??
          (closeTarget.getAttribute(closeAttribute)?.trim() || null)));
    this.closeTarget = closeTarget ?? null;
  }
}

export function assignOverlayResult<T>(element: HTMLElement, result: T): void {
  overlayResultMap.set(element, result);
}

// A global collection of existing overlays.
export const overlayRefs: SbbOverlayBaseElement[] = [];

export abstract class SbbOverlayBaseElement extends SbbNegativeMixin(SbbOpenCloseBaseElement) {
  public static override styles: CSSResultGroup = [popoverResetStyles, screenReaderOnlyStyles];

  /**
   * The element that will trigger the menu overlay.
   *
   * For attribute usage, provide an id reference.
   */
  @idReference()
  @property()
  public accessor trigger: HTMLElement | null = null;

  /** This will be forwarded as aria-label to the relevant nested element to describe the purpose of the overlay. */
  @forceType()
  @property({ attribute: 'accessibility-label' })
  public accessor accessibilityLabel: string = '';

  /**
   * Whether to skip restoring focus to the previously-focused element when the overlay is closed.
   * Note that automatic focus restoration is an accessibility feature, and it is recommended that
   * you provide your own equivalent, if you decide to turn it off.
   */
  @forceType()
  @property({ type: Boolean })
  public accessor skipFocusRestoration: boolean = false;

  // The last element which had focus before the component was opened.
  protected lastFocusedElement?: HTMLElement;
  protected lastClosedTarget?: HTMLElement;
  protected openOverlayController?: AbortController;
  protected focusTrapController = new SbbFocusTrapController(this);
  protected scrollHandler = new SbbScrollController(this);
  protected lastResult: any;
  protected language = new SbbLanguageController(this);
  protected inertController = new SbbInertController(this);
  protected escapableOverlayController = new SbbEscapableOverlayController(this);

  private _triggerElement: HTMLElement | null = null;
  private _triggerAbortController?: AbortController;

  /** Whether the title was announced. Helps to avoid clearing too many times. */
  private _announced = false;
  private _announcedAbortController?: AbortController;
  protected abstract closeAttribute: string;
  protected closeTag?: string;

  public constructor() {
    super();

    this.addEventListener('animationend', (e) => {
      if (e.target === this) {
        this.onOverlayAnimationEnd(e);
      }
    });
    this.addEventListener('click', (event: Event) => this.closeOnSbbOverlayCloseClick(event));
  }

  protected override requestOpen(): boolean {
    return !this._hasClosedParent() && super.requestOpen();
  }

  protected abstract isZeroAnimationDuration(): boolean;

  /** Opens the component. Focus returns to the source, or to the trigger if omitted. */
  public override open(source?: HTMLElement): void {
    if (!this.requestOpen()) {
      return;
    }

    this.lastFocusedElement = (source ?? (document.activeElement as HTMLElement)) || undefined;

    this.showPopoverInternal({ source: this.lastFocusedElement });
    this.state = 'opening';

    if (this._triggerElement) {
      this._triggerElement.ariaExpanded = 'true';
    }

    // Add this overlay to the global collection
    overlayRefs.push(this);

    this.scrollHandler.disableScroll();
    this.escapableOverlayController.connect();
    this.inertController.activate();

    // Focus the initial element as a first attempt to avoid that focus lands on body when the overlay is opened. This is especially important for screen readers.
    // In handleOpening() we will retry focusing the initial element in case it was not focusable on the first attempt (like for late rendering).
    this.focusTrapController.focusInitialElement();
    this.focusTrapController.enabled = true;
    this.attachOpenOverlayEvents();

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `opened` state.
    if (this.isZeroAnimationDuration()) {
      this.handleOpening();
    }
  }

  protected handleOpening(): void {
    this.state = 'opened';

    // Retry focusing the initial element in case it was not focusable on the first attempt.
    this.focusTrapController.focusInitialElement();

    // Use timeout to read label after focused element
    setTimeout(() => this.announceTitle());

    this.dispatchOpenEvent();
  }

  /** Closes the component. */
  public override close(result?: any, target?: HTMLElement): void {
    if (this.state === 'closing' || this.state === 'closed') {
      return;
    }
    this.lastResult = result ?? null;
    this.lastClosedTarget = target;

    if (!this.requestClose()) {
      return;
    }
    this.state = 'closing';

    if (this._triggerElement) {
      this._triggerElement.ariaExpanded = 'false';
    }

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `closed` state.
    if (this.isZeroAnimationDuration()) {
      this.handleClosing();
    }
  }

  protected handleClosing(): void {
    this.state = 'closed';
    this.hidePopoverInternal();

    this.openOverlayController?.abort();
    this.focusTrapController.enabled = false;
    this.inertController.deactivate();
    this.escapableOverlayController.disconnect();

    this.removeInstanceFromGlobalCollection();

    // Enable scrolling for content below the dialog if no dialog is open
    if (!overlayRefs.length) {
      this.scrollHandler.enableScroll();
    }

    if (!this.skipFocusRestoration) {
      // Manually focus last focused element
      this.lastFocusedElement?.focus();
    }

    this.dispatchCloseEvent();
  }

  /**
   * Check if there is a parent dialog or overlay in the DOM that is closed.
   * In this case, the overlay should not be opened because it would break the state.
   * Not nested but stacked overlays are supported so this logic does not apply in this case.
   */
  private _hasClosedParent(): boolean {
    const parentDialog =
      this.parentElement?.closest<SbbOverlayBaseElement>('sbb-dialog, sbb-overlay');

    return (parentDialog?.state === 'closed' || parentDialog?.state === 'closing') ?? false;
  }

  public override connectedCallback(): void {
    this.popover = 'manual';
    super.connectedCallback();
    if (this.hasUpdated) {
      this._configureTrigger();
    }
  }

  // Check if the trigger is valid and attach click event listeners.
  private _configureTrigger(): void {
    if (this.trigger === this._triggerElement) {
      return;
    }

    this._triggerAbortController?.abort();
    removeAriaOverlayTriggerProperties(this._triggerElement);
    this._triggerElement = this.trigger;

    if (!this._triggerElement) {
      return;
    }

    setAriaOverlayTriggerProperties(this, this._triggerElement, 'dialog', this.state);
    this._triggerAbortController = new AbortController();
    this._triggerElement.addEventListener(
      'click',
      (event) => this.open(event.currentTarget as HTMLElement),
      {
        signal: this._triggerAbortController.signal,
      },
    );
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);

    this._configureTrigger();

    // If the component is already open on firstUpdate, fix the focus
    if (this.isOpen) {
      this.announceTitle();

      // TODO: find better solution
      // Problem: content's shadow DOM not yet ready, so focusing is impossible.
      setTimeout(() => {
        this.focusTrapController.focusInitialElement();
      }, 0);
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.openOverlayController?.abort();
    this.removeInstanceFromGlobalCollection();
    this.scrollHandler.enableScroll();
    this._triggerElement = null;
    this._triggerAbortController?.abort();
  }

  public override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    super.requestUpdate(name, oldValue, options);

    if (!isServer && (!name || name === 'trigger') && this.hasUpdated) {
      this._configureTrigger();
    }
  }

  protected attachOpenOverlayEvents(): void {
    this.openOverlayController = new AbortController();
  }

  protected removeInstanceFromGlobalCollection(): void {
    const indexInOverlayRefs = overlayRefs.indexOf(this as SbbOverlayBaseElement);
    if (indexInOverlayRefs > -1) {
      overlayRefs.splice(indexInOverlayRefs, 1);
    }
  }

  // Close the component on click of any element that has the `closeAttribute` attribute.
  protected closeOnSbbOverlayCloseClick(event: Event): void {
    const overlayCloseElement = event
      .composedPath()
      .find(
        (el, i, a): el is HTMLElement =>
          el instanceof HTMLElement &&
          i < a.indexOf(this) &&
          (el.hasAttribute(this.closeAttribute) || el.localName === this.closeTag) &&
          !el.hasAttribute('disabled') &&
          (el.closest(this.localName) === this || (this.shadowRoot?.contains(el) ?? false)),
      );

    if (!overlayCloseElement) {
      return;
    }

    if (overlayRefs.length) {
      overlayRefs[overlayRefs.length - 1].close(null, overlayCloseElement);
    }
  }

  protected announceTitle(label?: string): void {
    const resolvedLabel = this.accessibilityLabel || label;
    const insertedInDom = sbbLiveAnnouncer.announce(
      `${i18nDialog[this.language.current]}${resolvedLabel ? `, ${resolvedLabel}` : ''}`,
    );

    this._announcedAbortController?.abort();
    const announcedAbortController = (this._announcedAbortController = new AbortController());

    insertedInDom.then(() => {
      if (this._announcedAbortController !== announcedAbortController) {
        return;
      }

      this._announced = true;

      if (!this.openOverlayController || this.openOverlayController.signal.aborted) {
        this._clearTitle();
        return;
      }

      // Remove overlay label as soon as it is not needed anymore to prevent accessing it with browse mode.
      // Ensure it's called only once.
      const signal = AbortSignal.any([
        this.openOverlayController.signal,
        announcedAbortController.signal,
      ]);

      const listener = (): void => {
        this._clearTitle();
        announcedAbortController.abort();
      };

      signal.addEventListener('abort', listener, { once: true });
      window.addEventListener('keydown', listener, { signal });
      window.addEventListener('click', listener, { signal });
    });
  }

  private _clearTitle(): void {
    if (this._announced) {
      sbbLiveAnnouncer.clear();
    }
    this._announced = false;
  }

  /** @deprecated will be removed with next major version. */
  protected removeAriaLiveRefContent(): void {
    // no-op
  }

  /** @deprecated will be removed with next major version. */
  protected setAriaLiveRefContent(_label?: string): void {
    // no-op
  }

  // Wait for dialog transition to complete.
  // In rare cases, it can be that the animationEnd event is triggered twice.
  // To avoid entering a corrupt state, exit when state is not expected.
  protected onOverlayAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'open' && this.state === 'opening') {
      this.handleOpening();
    } else if (event.animationName === 'close' && this.state === 'closing') {
      this.handleClosing();
    }
  }
}
