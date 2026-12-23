import { ResizeController } from '@lit-labs/observers/resize-controller.js';
import {
  type CSSResultGroup,
  isServer,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';
import { html } from 'lit/static-html.js';

import { isZeroAnimationDuration, SbbPropertyWatcherController } from '../../core.ts';
import {
  overlayRefs,
  SbbOverlayBaseElement,
  SbbOverlayCloseEvent as SbbDialogCloseEvent,
} from '../../overlay.pure.ts';
import type { SbbDialogContentElement } from '../dialog-content/dialog-content.component.ts';
import type { SbbDialogTitleElement } from '../dialog-title/dialog-title.component.ts';

import style from './dialog.scss?inline';

export {
  assignOverlayResult as assignDialogResult,
  SbbOverlayCloseEvent as SbbDialogCloseEvent,
} from '../../overlay.pure.ts';

/**
 * It displays an interactive overlay element.
 *
 * @slot - Use the unnamed slot to provide a `sbb-dialog-title`, `sbb-dialog-content` and an optional `sbb-dialog-actions`.
 * @cssprop [--sbb-dialog-z-index=var(--sbb-overlay-default-z-index)] - To specify a custom stack order,
 * the `z-index` can be overridden by defining this CSS variable. The default `z-index` of the
 * component is set to `var(--sbb-overlay-default-z-index)` with a value of `1000`.
 */
export class SbbDialogElement extends SbbOverlayBaseElement {
  public static override readonly elementName: string = 'sbb-dialog';
  public static override styles: CSSResultGroup = [unsafeCSS(style)];

  /** Backdrop click action. */
  @property({ attribute: 'backdrop-action' }) public accessor backdropAction: 'close' | 'none' =
    'close';

  /** Backdrop density. */
  @property({ attribute: 'backdrop', reflect: true }) public accessor backdrop:
    'opaque' | 'translucent' = 'opaque';

  // We use a timeout as a workaround to the "ResizeObserver loop completed with undelivered notifications" error.
  // For more details:
  // - https://github.com/WICG/resize-observer/issues/38#issuecomment-422126006
  // - https://github.com/juggle/resize-observer/issues/103#issuecomment-1711148285
  private _dialogContentResizeObserver = new ResizeController(this, {
    target: null,
    skipInitial: true,
    callback: () => setTimeout(() => this._updateOverflowState()),
  });

  private readonly _layoutObserver = isServer
    ? undefined
    : new MutationObserver(() => this._syncLayout());
  private _title: SbbDialogTitleElement | null = null;
  private readonly _titleLevelWatcher = new SbbPropertyWatcherController(this, () => this._title, {
    visualLevel: (title) => this._syncTitleLevel(title.visualLevel),
  });

  // Inside SbbDialogElement (or SbbOverlayBaseElement)
  private _isPointerDownOutsideDialog = false;
  protected closeAttribute: string = 'sbb-dialog-close';
  protected override closeTag: string = 'sbb-dialog-close-button';

  public constructor() {
    super();
    // Close dialog on backdrop click
    this.addEventListener('scroll', () => this._updateOverflowState(), {
      passive: true,
      capture: true,
    });
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this._syncLayout();
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._layoutObserver?.disconnect();
  }

  /** Announce the accessibility label or dialog title for screen readers. */
  public override announceTitle(
    label = this._findElement('sbb-dialog-title')?.textContent.trim(),
  ): void {
    super.announceTitle(label);
  }

  protected override attachOpenOverlayEvents(): void {
    super.attachOpenOverlayEvents();

    window.addEventListener(
      'pointerdown',
      (event: PointerEvent) => {
        // Only track if this is the topmost open overlay and backdropAction is 'close'.
        // True when clicking on ::backdrop (which passes through to underlying elements).
        this._isPointerDownOutsideDialog =
          this.backdropAction === 'close' && this._isBackdropClick(event);
      },
      { signal: this.openOverlayController!.signal, capture: true },
    );

    window.addEventListener(
      'pointerup',
      (event: PointerEvent) => {
        if (
          this.backdropAction === 'close' &&
          this._isPointerDownOutsideDialog &&
          this._isBackdropClick(event)
        ) {
          this.close();
        }

        this._isPointerDownOutsideDialog = false;
      },
      { signal: this.openOverlayController!.signal, capture: true },
    );
  }

  /**
   * Determines whether a pointer event qualifies as a valid backdrop click for this dialog.
   *
   * Returns `true` only when:
   * - This dialog is the topmost entry in `overlayRefs`.
   * - The event's `composedPath()` does not include this dialog (since clicks on native `::backdrop`
   *   pass through to underlying elements outside the dialog).
   * - The event did not originate inside another open top-layer popover (e.g. `sbb-toast`) stacked
   *   above the dialog. Ancestor popovers (`el.contains(this)`) are excluded so clicking the
   *   backdrop of a nested dialog over its parent dialog still dismisses the inner dialog.
   */
  private _isBackdropClick(event: PointerEvent): boolean {
    const path = event.composedPath();
    return (
      overlayRefs[overlayRefs.length - 1] === this &&
      !path.includes(this) &&
      !path.some(
        (el) => el instanceof HTMLElement && el.matches(':popover-open') && !el.contains(this),
      )
    );
  }

  protected isZeroAnimationDuration(): boolean {
    return isZeroAnimationDuration(this, '--sbb-dialog-animation-duration');
  }

  protected handleClosing(): void {
    const contentElement = this._contentElement();

    contentElement?.scrollTo(0, 0);
    this.state = 'closed';
    this.hidePopoverInternal();

    this.inertController.deactivate();
    if (!this.skipFocusRestoration) {
      // Manually focus last focused element
      this.lastFocusedElement?.focus();
    }
    this.openOverlayController?.abort();
    this.focusTrapController.enabled = false;
    if (contentElement) {
      this._dialogContentResizeObserver.hostDisconnected();
    }
    this.removeInstanceFromGlobalCollection();
    // Enable scrolling for content below the dialog if no dialog is open
    if (!overlayRefs.length) {
      this.scrollHandler.enableScroll();
    }
    this.escapableOverlayController.disconnect();
    this.dispatchCloseEvent();
  }

  protected handleOpening(): void {
    this.state = 'opened';
    this.inertController.activate();
    this.focusTrapController.focusInitialElement();
    this.focusTrapController.enabled = true;
    // Use timeout to read label after focused element
    setTimeout(() => this.announceTitle());

    const contentElement = this._contentElement();
    if (contentElement) {
      this._dialogContentResizeObserver.observe(contentElement);
    }
    this.dispatchOpenEvent();
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);

    // Subclasses can render dialog parts into the shadow root on the first update.
    this._syncLayout();

    // If the component is already open on firstUpdate, announce the title
    if (this.isOpen) {
      this.announceTitle();
    }

    this._syncTitleNegative();
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has('negative')) {
      this._syncTitleNegative();
    }
  }

  private _syncTitleNegative(): void {
    const dialogTitle = this.querySelector?.('sbb-dialog-title');
    const closeButton = this.querySelector?.('sbb-dialog-close-button');

    if (dialogTitle) {
      dialogTitle.negative = this.negative;
    }

    if (closeButton) {
      closeButton.negative = this.negative;
    }
  }

  private _syncLayout(): void {
    if (!this._layoutObserver) {
      return;
    }

    const hasIntermediateElement =
      this.querySelector(
        ':scope > :is(sbb-dialog-title, sbb-dialog-close-button, sbb-dialog-content, sbb-dialog-actions)',
      ) === null;
    const wrapper = hasIntermediateElement ? this.firstElementChild : null;

    // As the easter-egg has the elements in the shadow DOM, we need to check for the shadowRoot as well.
    this._title =
      (wrapper ?? this).querySelector<SbbDialogTitleElement>(':scope > sbb-dialog-title') ??
      this.shadowRoot?.querySelector<SbbDialogTitleElement>('sbb-dialog-title') ??
      null;
    this.toggleState('has-intermediate-element', hasIntermediateElement);
    this.toggleState('has-title', !!this._title);
    if (!this._title) {
      this._syncTitleLevel(null);
    }
    // Watches the new title (or releases the previous one) and syncs its current level.
    this._titleLevelWatcher.connect();

    // Observe only layout inputs, not the entire dialog content subtree.
    this._layoutObserver.disconnect();
    this._layoutObserver.observe(this, { childList: true });
    if (wrapper) {
      this._layoutObserver.observe(wrapper, { childList: true });
    }
  }

  private _syncTitleLevel(visualLevel: SbbDialogTitleElement['visualLevel'] | null): void {
    this.toggleState('title-level-3', visualLevel === '3');
    this.toggleState('title-level-5', visualLevel === '5');
  }

  private _updateOverflowState(): void {
    const contentElement = this._contentElement();
    this.toggleState('top-shadow', (contentElement?.scrollTop ?? 0) > 0);
    this.toggleState(
      'bottom-shadow',
      (contentElement?.scrollTop ?? 0) + (contentElement?.offsetHeight ?? 0) <
        (contentElement?.scrollHeight ?? 0),
    );
  }

  private _contentElement(): SbbDialogContentElement | null {
    return this._findElement('sbb-dialog-content');
  }

  private _findElement<K extends keyof HTMLElementTagNameMap>(
    tagName: K,
  ): HTMLElementTagNameMap[K] | null {
    return this.querySelector?.(tagName) ?? this.shadowRoot?.querySelector?.(tagName) ?? null;
  }

  protected override dispatchBeforeCloseEvent(): boolean {
    /** @type {SbbDialogCloseEvent} Emits whenever the component begins the closing transition. Can be canceled. */
    return this.dispatchEvent(
      new SbbDialogCloseEvent('beforeclose', {
        cancelable: true,
        closeAttribute: this.closeAttribute,
        closeTarget: this.lastClosedTarget,
        result: this.lastResult,
      }),
    );
  }

  protected override dispatchCloseEvent(): boolean {
    /** @type {SbbDialogCloseEvent} Emits whenever the component is closed. */
    return this.dispatchEvent(
      new SbbDialogCloseEvent('close', {
        closeAttribute: this.closeAttribute,
        closeTarget: this.lastClosedTarget,
        result: this.lastResult,
      }),
    );
  }

  protected override render(): TemplateResult {
    return html`<slot @slotchange=${() => this._syncTitleNegative()}></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-dialog': SbbDialogElement;
  }
}
