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
  protected isNativePopoverToggle = false;

  private _isInternalPopoverToggle = false;

  /** Whether the element is open. */
  public get isOpen(): boolean {
    return this.state === 'opened';
  }

  public constructor() {
    super();
    this.state = 'closed';

    this.addEventListener('beforetoggle', (event: Event) => {
      if (this._isInternalPopoverToggle) {
        return;
      }

      const toggleEvent = event as ToggleEvent & { source?: HTMLElement | null };
      if (toggleEvent.newState === 'open') {
        // If a subclass already started opening and called `this.showPopover()` directly
        // instead of `this.showPopoverInternal()`, don't re-enter `this.open()`.
        if (this.state === 'opening' || this.state === 'opened') {
          return;
        }
        if (!this.canOpen()) {
          toggleEvent.preventDefault();
          return;
        }
        this.isNativePopoverToggle = true;
        try {
          this.open(toggleEvent.source ?? undefined);
        } finally {
          this.isNativePopoverToggle = false;
        }
      } else if (toggleEvent.newState === 'closed') {
        // Same protection if a subclass set `state = 'closing' | 'closed'` and called `hidePopover()` directly
        if (this.state === 'closing' || this.state === 'closed') {
          return;
        }
        this.isNativePopoverToggle = true;
        try {
          this.close(undefined, toggleEvent.source ?? undefined);
        } finally {
          this.isNativePopoverToggle = false;
        }
      }
    });
    this.addEventListener('command', (event: Event) => {
      const commandEvent = event as Event & { command: string; source?: HTMLElement | null };
      if (commandEvent.command === '--show-modal' || commandEvent.command === '--open') {
        this.open(commandEvent.source ?? undefined);
      } else if (commandEvent.command === '--close') {
        this.close(undefined, commandEvent.source ?? undefined);
      }
    });
  }

  /** Opens the component. */
  public abstract open(source?: HTMLElement): void;
  /** Closes the component. */
  public abstract close(result?: any, target?: HTMLElement): void;

  /** Whether the component can currently be opened. */
  protected canOpen(): boolean {
    return this.state !== 'opening' && this.state !== 'opened' && this.dispatchBeforeOpenEvent();
  }

  /** Shows the popover unless already triggered by a native popover toggle. */
  protected showPopoverInternal(): void {
    if (
      this.isNativePopoverToggle ||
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
    if (this.isNativePopoverToggle || !this.matches?.(':popover-open')) {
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
