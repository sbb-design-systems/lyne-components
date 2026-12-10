import { SbbElement } from './element.ts';

export type SbbOpenedClosedState = 'closed' | 'opening' | 'opened' | 'closing';

/**
 * Base class for overlay components.
 */
export abstract class SbbOpenCloseBaseElement extends SbbElement {
  public static readonly events = {
    beforeopen: 'beforeopen',
    open: 'open',
    beforeclose: 'beforeclose',
    close: 'close',
  } as const;

  /** The state of the component. */
  protected set state(state: SbbOpenedClosedState) {
    if (this._state) {
      this.internals.states.delete(`state-${this._state}`);
    }
    this._state = state;
    if (this._state) {
      this.internals.states.add(`state-${this._state}`);
    }
  }
  protected get state(): SbbOpenedClosedState {
    return this._state;
  }
  private _state!: SbbOpenedClosedState;

  /** True while reacting to a native `beforetoggle` event (e.g. `showPopover()`, `hidePopover()`, `popovertarget`). */
  private _isNativePopoverToggle = false;
  private _isInternalPopoverToggle = false;
  private _lastBeforeOpenResult?: boolean;

  /** Whether the element is open. */
  public get isOpen(): boolean {
    return this.state === 'opened';
  }

  public constructor() {
    super();
    this.state = 'closed';

    // Handle native `beforetoggle` events, which are emitted by the native popover toggle button (e.g. `<button popovertarget>`).
    this.addEventListener('beforetoggle', (event: ToggleEvent) => {
      if (this._isInternalPopoverToggle) {
        return;
      }
      const source = event.source as HTMLElement | undefined;

      if (event.newState === 'open') {
        this._isNativePopoverToggle = true;
        this.open(source);
        if (!this._lastBeforeOpenResult) {
          event.preventDefault();
        }
        this._isNativePopoverToggle = false;
      } else if (event.newState === 'closed') {
        this._isNativePopoverToggle = true;
        this.close(undefined, source);
        this._isNativePopoverToggle = false;
      }
    });
  }

  /** Opens the component. */
  public abstract open(source?: HTMLElement): void;
  /** Closes the component. */
  public abstract close(result?: any, target?: HTMLElement): void;

  /** Whether the component can currently be opened. */
  protected requestOpen(): boolean {
    return (this._lastBeforeOpenResult =
      this.state !== 'opening' && this.state !== 'opened' && this.dispatchBeforeOpenEvent());
  }

  /** Whether the component can currently be closed. */
  protected requestClose(): boolean {
    return (
      this.state !== 'closing' &&
      this.state !== 'closed' &&
      // Note: native `beforetoggle` on close is not cancelable by spec, so only abort when triggered programmatically / via command.
      (this._isNativePopoverToggle || this.dispatchBeforeCloseEvent())
    );
  }

  /** Shows the popover unless already triggered by a native popover toggle. */
  protected showPopoverInternal(): void {
    if (
      this._isNativePopoverToggle ||
      !this.hasAttribute('popover') ||
      this.matches?.(':popover-open')
    ) {
      return;
    }

    this._isInternalPopoverToggle = true;
    try {
      this.showPopover?.();
    } finally {
      this._isInternalPopoverToggle = false;
    }
  }

  /** Hides the popover unless already triggered by a native popover toggle. */
  protected hidePopoverInternal(): void {
    if (this._isNativePopoverToggle || !this.matches?.(':popover-open')) {
      return;
    }

    this._isInternalPopoverToggle = true;
    try {
      this.hidePopover?.();
    } finally {
      this._isInternalPopoverToggle = false;
    }
  }

  /** The method which is called on escape key press. Defaults to calling close() */
  public escapeStrategy(): void {
    this.close();
  }

  protected dispatchBeforeOpenEvent(): boolean {
    /** Emits whenever the component starts the opening transition. Can be canceled. */
    return this.dispatchEvent(new Event('beforeopen', { cancelable: true }));
  }

  protected dispatchOpenEvent(): boolean {
    /** Emits whenever the component is opened. */
    return this.dispatchEvent(new Event('open'));
  }

  protected dispatchBeforeCloseEvent(): boolean {
    /** Emits whenever the component begins the closing transition. Can be canceled. */
    return this.dispatchEvent(new Event('beforeclose', { cancelable: true }));
  }

  protected dispatchCloseEvent(): boolean {
    /** Emits whenever the component is closed. */
    return this.dispatchEvent(new Event('close'));
  }
}

declare global {
  interface GlobalEventHandlersEventMap {
    beforeopen: Event;
    beforeclose: Event;
    open: Event;
    close: Event;
  }
}
