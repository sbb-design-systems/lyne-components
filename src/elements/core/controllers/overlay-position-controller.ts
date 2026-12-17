import { isServer, type ReactiveController, type ReactiveControllerHost } from 'lit';

const cssAnchorPositionSupported = !isServer && CSS.supports('anchor-name', '--test');

const physicalSupportedPositions = [
  'top',
  'bottom',
  'left',
  'right',
  'top span-left',
  'top span-right',
  'bottom span-left',
  'bottom span-right',
  'left span-top',
  'left span-bottom',
  'right span-top',
  'right span-bottom',
];

// Note: if you add new logical supported positions, update also the 'rtlPositionMapping'
const logicalSupportedPositions = [
  'block-start',
  'block-end',
  'inline-start',
  'inline-end',
  'block-start span-inline-start',
  'block-start span-inline-end',
  'block-end span-inline-start',
  'block-end span-inline-end',
  'inline-start span-block-start',
  'inline-start span-block-end',
  'inline-end span-block-start',
  'inline-end span-block-end',
];

const rtlPositionMapping: { [key: string]: string } = {
  'block-start': 'block-start',
  'block-end': 'block-end',
  'inline-start': 'inline-end',
  'inline-end': 'inline-start',
  'block-start span-inline-start': 'block-start span-inline-end',
  'block-start span-inline-end': 'block-start span-inline-start',
  'block-end span-inline-start': 'block-end span-inline-end',
  'block-end span-inline-end': 'block-end span-inline-start',
  'inline-start span-block-start': 'inline-end span-block-start',
  'inline-start span-block-end': 'inline-end span-block-end',
  'inline-end span-block-start': 'inline-start span-block-start',
  'inline-end span-block-end': 'inline-start span-block-end',
};

const supportedPositions = [...physicalSupportedPositions, ...logicalSupportedPositions];
let nextId = 0;

const partStyleSheets = !isServer
  ? new WeakMap<Document | ShadowRoot, { sheet: CSSStyleSheet; rules: Map<string, string> }>()
  : null!;

/**
 * Describes how an element can be targeted by CSS in a tree scope (root).
 * Either directly (inline style) or, if located in a shadow tree, via a `::part()` rule.
 */
interface SbbTreeScopeTarget {
  root: Node;
  part?: { host: Element; name: string };
}

/** Returns the tree scopes in which the element can be styled (inline first). */
const treeScopeTargets = (element: Element): SbbTreeScopeTarget[] => {
  const root = element.getRootNode();
  const targets: SbbTreeScopeTarget[] = [{ root }];
  const part = element.part?.[0];
  if (root instanceof ShadowRoot && part) {
    targets.push({ root: root.host.getRootNode(), part: { host: root.host, name: part } });
  }
  return targets;
};

/** Whether the given element is an inclusive ancestor of the node in the flat tree. */
const isFlatTreeAncestor = (element: Element, node: Node): boolean => {
  let current: Node | null = node;
  while (current) {
    if (current === element) {
      return true;
    }
    current =
      (current as Element | Text).assignedSlot ??
      (current instanceof ShadowRoot ? current.host : current.parentNode);
  }
  return false;
};

/** Adds (or removes, if rule is null) a rule to a shared style sheet adopted by the given root. */
const updatePartStyleSheet = (
  root: Document | ShadowRoot,
  key: string,
  rule: string | null,
): void => {
  let entry = partStyleSheets.get(root);
  if (!entry) {
    if (!rule) {
      return;
    }
    entry = { sheet: new CSSStyleSheet(), rules: new Map() };
    partStyleSheets.set(root, entry);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, entry.sheet];
  }
  if (rule) {
    entry.rules.set(key, rule);
  } else {
    entry.rules.delete(key);
  }
  entry.sheet.replaceSync(Array.from(entry.rules.values()).join('\n'));
};

type SbbAnchorProperty = 'anchor-name' | 'position-anchor';

const partHostAttribute = 'data-sbb-overlay-part-host';
let nextPartHostId = 0;
const partHostIds = !isServer ? new WeakMap<Element, string>() : null!;
const partHostRules = !isServer ? new WeakMap<Element, Set<string>>() : null!;
const declaredNames = !isServer ? new WeakMap<Element, Map<string, string[]>>() : null!;

/**
 * Adds or removes a name to/from the given property of the element.
 * As multiple controllers can target the same element, the names are combined.
 * `anchor-name` accepts a list of names. `position-anchor` only accepts a single name,
 * so the most recently added one is used.
 * If the target describes a part, the declaration is applied via a single `::part()` rule
 * per host, part and property. Otherwise, it is applied as inline style.
 */
const updateNameDeclaration = (
  element: HTMLElement,
  target: SbbTreeScopeTarget,
  property: SbbAnchorProperty,
  name: string,
  add: boolean,
): void => {
  const { root, part } = target;
  const partTarget =
    part && (root instanceof Document || root instanceof ShadowRoot) ? { ...part, root } : null;
  const key = `${property}|${partTarget ? 'part' : 'inline'}`;

  let declarations = declaredNames.get(element);
  if (!declarations) {
    declarations = new Map();
    declaredNames.set(element, declarations);
  }
  const names = (declarations.get(key) ?? []).filter((n) => n !== name);
  if (add) {
    names.push(name);
  }
  if (names.length) {
    declarations.set(key, names);
  } else {
    declarations.delete(key);
  }
  const value = property === 'anchor-name' ? names.join(', ') : names.at(-1);

  if (!partTarget) {
    if (value) {
      element.style.setProperty(property, value);
    } else {
      element.style.removeProperty(property);
    }
    return;
  }

  const { host } = partTarget;
  let hostId = partHostIds.get(host);
  if (!hostId) {
    hostId = `${++nextPartHostId}`;
    partHostIds.set(host, hostId);
  }
  const ruleKey = `${hostId}|${partTarget.name}|${property}`;
  let hostRules = partHostRules.get(host);
  if (!hostRules) {
    hostRules = new Set();
    partHostRules.set(host, hostRules);
  }

  if (value) {
    updatePartStyleSheet(
      partTarget.root,
      ruleKey,
      `[${partHostAttribute}='${hostId}']::part(${partTarget.name}) { ${property}: ${value}; }`,
    );
    hostRules.add(ruleKey);
    host.setAttribute(partHostAttribute, hostId);
  } else {
    updatePartStyleSheet(partTarget.root, ruleKey, null);
    hostRules.delete(ruleKey);
    if (!hostRules.size) {
      host.removeAttribute(partHostAttribute);
    }
  }
};

export interface SbbOverlayPositionControllerOptions {
  /** Whether to use the polyfill. Defaults to true if CSS Anchor Positioning is not supported. */
  usePolyfill?: boolean;
  /** Returns the element which should be positioned. Defaults to the host. */
  overlay?: () => HTMLElement | null | undefined;
  /**
   * Only used in polyfill mode. If no position fits, the position with the most available
   * block space is used and `--sbb-overlay-controller-max-height` is set on the overlay.
   * Natively, this should be implemented by using appropriate `@position-try` rules.
   */
  shrink?: boolean;
  /** Called when the position of the overlay changes. */
  onPositionChange?: (position: string) => void;
}

/**
 * Controller for managing overlays positioning. Also acts as a polyfill when native
 * CSS Anchor Positioning is not supported (enough).
 * Applies unique anchor names when using native CSS Anchor Positioning
 * or calculates and applies correct positions in polyfill mode.
 *
 * As anchor names are tree-scoped, the anchor and the overlay need to be in the same tree scope.
 * Otherwise, they need to be exposed with a `part` attribute, so that `anchor-name` and/or
 * `position-anchor` can be applied via `::part()` rules from a common (parent) tree scope.
 * If this is not possible, the polyfill is used. The polyfill is also used, if the anchor is
 * an ancestor of the overlay (in the flat tree), as such an element can't be used as anchor natively.
 *
 * Also, the controller sets the 'data-position' attribute on the overlay element.
 * This can be used to apply specific styles based on the current position of the overlay.
 * Additionally, the dimensions of the anchor are provided with the
 * `--sbb-overlay-controller-trigger-width` and `--sbb-overlay-controller-trigger-height` CSS variables.
 *
 * ### Implementation
 * Define and apply the following CSS variables on the overlay element:
 * ```scss
 *   --sbb-overlay-position-area: block-end; // Default
 *   --sbb-overlay-position-try-fallbacks: block-start, inline-end, inline-start; // Fallbacks
 *
 *   position-area: var(--sbb-overlay-position-area);
 *   position-try-fallbacks: var(--sbb-overlay-position-try-fallbacks);
 * ```
 */
export class SbbOverlayPositionController implements ReactiveController {
  private readonly _resizeObserver = !isServer
    ? new ResizeObserver(() => this._requestCalculatePosition())
    : null!;
  private readonly _overlayGetter: () => HTMLElement | null | undefined;
  private readonly _forcePolyfill: boolean;
  private readonly _shrink: boolean;
  private readonly _onPositionChange?: (position: string) => void;
  private _usePolyfill: boolean;
  private _abortController?: AbortController;
  private _anchor?: HTMLElement;
  private _cleanups: (() => void)[] = [];
  private _overlayStyles?: CSSStyleDeclaration;
  private _overlayStylesElement?: HTMLElement;
  private _appliedMode?: { overlay: HTMLElement; polyfill: boolean };
  private _frame?: ReturnType<typeof requestAnimationFrame>;
  private _resetFrame?: { overlay: HTMLElement; frame: ReturnType<typeof requestAnimationFrame> };
  private _anchorName = `--sbb-overlay-anchor-${++nextId}`;
  private _positions: string[] = [];
  private _lastPosition?: string;
  private _lastReportedPosition?: string;

  private get _overlay(): HTMLElement | null | undefined {
    return this._overlayGetter();
  }

  /** Get the current position. (e.g. block-end, block-start, etc.) */
  public get currentPosition(): string {
    if (this._usePolyfill) {
      return this._lastPosition ?? this._positions[0] ?? '';
    } else {
      return this._getOverlayStyles()?.getPropertyValue('position-area') ?? '';
    }
  }

  public constructor(
    host: ReactiveControllerHost & HTMLElement,
    options: boolean | SbbOverlayPositionControllerOptions = {},
  ) {
    const { usePolyfill, overlay, shrink, onPositionChange } =
      typeof options === 'boolean' ? { usePolyfill: options } : options;
    host.addController(this);
    this._forcePolyfill = usePolyfill ?? !cssAnchorPositionSupported;
    this._usePolyfill = this._forcePolyfill;
    this._overlayGetter = overlay ?? (() => host);
    this._shrink = shrink ?? false;
    this._onPositionChange = onPositionChange;
  }

  public hostConnected(): void {
    this._applyMode();
  }

  public hostUpdate(): void {
    if (isServer) {
      return;
    }
    this._readPositionsFromCss();
  }

  /**
   * Connects the overlay to the given trigger element and determines the optimal position.
   * Usually, this is called when the overlay is opened.
   * @param anchor The anchor element.
   */
  public connect(anchor: HTMLElement): void {
    if (isServer) {
      return;
    }

    if (this._anchor) {
      this.disconnect();
    }
    this._cancelPositionTryFallbackReset();
    this._anchor = anchor;
    this._lastReportedPosition = undefined;
    const overlay = this._overlay;
    this._usePolyfill = this._forcePolyfill || !overlay || !this._applyAnchoring(anchor, overlay);
    this._applyMode();

    this._readPositionsFromCss();
    this._calculatePosition();
    this._abortController?.abort();
    this._abortController = new AbortController();

    // We need to use capture here to react to all scroll events.
    // If capture was not used, then scroll events inside separate scroll
    // containers would not be caught.
    document.addEventListener('scroll', () => this._requestCalculatePosition(), {
      capture: true,
      passive: true,
      signal: this._abortController.signal,
    });
    window.addEventListener('resize', () => this._requestCalculatePosition(), {
      passive: true,
      signal: this._abortController.signal,
    });
    this._resizeObserver.observe(anchor, { box: 'border-box' });
    if (overlay) {
      this._resizeObserver.observe(overlay, { box: 'border-box' });
    }
  }

  public disconnect(): void {
    this._removeAnchoring();
    this._anchor = undefined;
    this._abortController?.abort();
    this._resizeObserver?.disconnect();
    if (!this._usePolyfill) {
      this._resetPositionTryFallback();
    }
  }

  /**
   * Synchronously recalculates the position of the overlay (e.g. after the content changed).
   * Has no effect, if the controller is not connected.
   */
  public updatePosition(): void {
    if (!this._anchor) {
      return;
    }
    this._readPositionsFromCss();
    this._calculatePosition();
  }

  /**
   * Applies the anchor name to the anchor and the position anchor to the overlay.
   * As anchor names are tree-scoped, both need to be declared in the same tree scope.
   * If the anchor or the overlay is located in a different shadow tree, they can be
   * targeted from the parent tree scope by a `::part()` rule, if they have a `part` attribute.
   * Returns false, if no common tree scope could be found.
   */
  private _applyAnchoring(anchor: HTMLElement, overlay: HTMLElement): boolean {
    // An ancestor of the overlay (in the flat tree) can't be used as anchor.
    if (isFlatTreeAncestor(anchor, overlay)) {
      return false;
    }

    const overlayTargets = treeScopeTargets(overlay);
    for (const anchorTarget of treeScopeTargets(anchor)) {
      const overlayTarget = overlayTargets.find((t) => t.root === anchorTarget.root);
      if (overlayTarget) {
        this._declareName(anchor, anchorTarget, 'anchor-name');
        this._declareName(overlay, overlayTarget, 'position-anchor');
        return true;
      }
    }
    return false;
  }

  private _declareName(
    element: HTMLElement,
    target: SbbTreeScopeTarget,
    property: SbbAnchorProperty,
  ): void {
    const name = this._anchorName;
    updateNameDeclaration(element, target, property, name, true);
    this._cleanups.push(() => updateNameDeclaration(element, target, property, name, false));
  }

  private _removeAnchoring(): void {
    this._cleanups.splice(0).forEach((cleanup) => cleanup());
  }

  /** Applies the styles needed for either the native or the polyfill mode. */
  private _applyMode(): void {
    const overlay = this._overlay;
    if (
      isServer ||
      !overlay ||
      (this._appliedMode?.overlay === overlay && this._appliedMode.polyfill === this._usePolyfill)
    ) {
      return;
    }

    if (!this._usePolyfill) {
      if (this._appliedMode?.overlay === overlay) {
        overlay.style.removeProperty('position-area');
        overlay.style.removeProperty('position-try-fallbacks');
        overlay.style.removeProperty('left');
        overlay.style.removeProperty('top');
        overlay.style.removeProperty('--sbb-overlay-controller-max-height');
      }
    } else {
      overlay.style.removeProperty('position-anchor');
      // Reset the 'position-area' value to avoid any unwanted side effect when using the polyfill.
      overlay.style.setProperty('position-area', 'initial');
      overlay.style.setProperty('position-try-fallbacks', 'none');
    }
    this._appliedMode = { overlay, polyfill: this._usePolyfill };
  }

  /**
   * Browsers remember the last successful position option (fallback) and prefer it
   * as long as it fits. As we want to evaluate the positions in the defined order on each
   * opening, the remembered position option needs to be reset, which happens when the
   * value of `position-try-fallbacks` changes for at least one rendering update.
   */
  private _resetPositionTryFallback(): void {
    const overlay = this._overlay;
    if (!overlay || this._resetFrame) {
      return;
    }
    overlay.style.setProperty('position-try-fallbacks', 'none');
    this._resetFrame = {
      overlay,
      frame: requestAnimationFrame(() => this._cancelPositionTryFallbackReset()),
    };
  }

  private _cancelPositionTryFallbackReset(): void {
    if (!this._resetFrame) {
      return;
    }
    cancelAnimationFrame(this._resetFrame.frame);
    this._resetFrame.overlay.style.removeProperty('position-try-fallbacks');
    this._resetFrame = undefined;
  }

  private _requestCalculatePosition(): void {
    this._frame ??= requestAnimationFrame(() => {
      this._calculatePosition();
      this._frame = undefined;
    });
  }

  private _calculatePosition(): void {
    const overlay = this._overlay;
    if (!this._anchor || !overlay) {
      return;
    }

    const { height, width } = this._anchor.getBoundingClientRect();
    overlay.style.setProperty('--sbb-overlay-controller-trigger-height', `${height}px`);
    overlay.style.setProperty('--sbb-overlay-controller-trigger-width', `${width}px`);

    if (this._usePolyfill) {
      if (this._shrink) {
        overlay.style.removeProperty('--sbb-overlay-controller-max-height');
      }
      let position = this._getOptimalPosition(this._positions);
      if (!position.fits && this._shrink && this._positions.length) {
        const { position: positionWithMostSpace, space } = this._positions
          .map((p) => ({ position: p, space: this._getAvailableBlockSpace(p) }))
          .reduce((current, next) => (next.space > current.space ? next : current));
        overlay.style.setProperty('--sbb-overlay-controller-max-height', `${Math.max(0, space)}px`);
        position = this._getOptimalPosition([positionWithMostSpace]);
      }
      this._applyOverlayPosition(position.position, position.left, position.top);
    }

    const currentPosition = this.currentPosition;
    overlay.setAttribute('data-position', currentPosition);
    if (this._lastReportedPosition !== currentPosition) {
      this._lastReportedPosition = currentPosition;
      this._onPositionChange?.(currentPosition);
    }
  }

  /**
   * Returns the available space in the block direction for the given position.
   * @param position The position to check.
   * @private
   */
  private _getAvailableBlockSpace(position: string): number {
    const { top, bottom } = this._anchor!.getBoundingClientRect();
    if (/^(top|block-start)\b/.test(position)) {
      return top;
    } else if (/^(bottom|block-end)\b/.test(position)) {
      return window.innerHeight - bottom;
    }
    return window.innerHeight;
  }

  private _getOverlayStyles(): CSSStyleDeclaration | undefined {
    const overlay = this._overlay;
    if (!overlay) {
      return undefined;
    }
    if (this._overlayStylesElement !== overlay) {
      this._overlayStylesElement = overlay;
      this._overlayStyles = getComputedStyle(overlay);
    }
    return this._overlayStyles;
  }

  /**
   * Calculates the optimal position that fits the overlay.
   * @param positions The list of positions to check.
   * @private
   */
  private _getOptimalPosition(positions: string[]): {
    left: number;
    top: number;
    position: string;
    fits?: boolean;
  } {
    const overlay = this._overlay!;
    const { offsetHeight: overlayHeight, offsetWidth: overlayWidth } = overlay;
    const { innerHeight: viewportHeight, innerWidth: viewportWidth } = window;
    const {
      top: triggerOffsetTop,
      left: triggerOffsetLeft,
      height: triggerHeight,
      width: triggerWidth,
    } = this._anchor!.getBoundingClientRect();

    const isRtl = overlay.matches(':dir(rtl)');
    const topSpace = triggerOffsetTop;
    const bottomSpace = viewportHeight - triggerHeight - triggerOffsetTop;
    const leftSpace = triggerOffsetLeft;
    const rightSpace = viewportWidth - triggerWidth - triggerOffsetLeft;

    // The difference between the overlay and the trigger width/height.
    const overlayWidthNet = overlayWidth - triggerWidth;
    const overlayHeightNet = overlayHeight - triggerHeight;

    // The amount that would exceed the trigger if the overlay were centered on it.
    const overlayWidthOverlap = overlayWidthNet / 2;
    const overlayHeightOverlap = overlayHeightNet / 2;

    // eslint-disable-next-line no-useless-assignment
    let result: ReturnType<typeof this._getOptimalPosition> = { left: 0, top: 0, position: '' };
    let firstPosition: ReturnType<typeof this._getOptimalPosition> | undefined = undefined;
    for (const position of positions) {
      // If rtl is enabled, we map the logical position to their RTL equivalent. (e.g. 'inline-start' -> 'inline-end')
      const physicalPosition =
        isRtl && logicalSupportedPositions.includes(position)
          ? rtlPositionMapping[position]
          : position;

      switch (physicalPosition) {
        default:
        case 'bottom':
        case 'block-end':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidthOverlap,
            top: triggerOffsetTop + triggerHeight,
            fits:
              overlayHeight <= bottomSpace &&
              overlayWidthOverlap <= leftSpace &&
              overlayWidthOverlap <= rightSpace,
          };
          break;
        case 'top':
        case 'block-start':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidthOverlap,
            top: triggerOffsetTop - overlayHeight,
            fits:
              overlayHeight <= topSpace &&
              overlayWidthOverlap <= leftSpace &&
              overlayWidthOverlap <= rightSpace,
          };
          break;
        case 'right':
        case 'inline-end':
          result = {
            position,
            left: triggerOffsetLeft + triggerWidth,
            top: triggerOffsetTop - overlayHeightOverlap,
            fits:
              overlayWidth <= rightSpace &&
              overlayHeightOverlap <= topSpace &&
              overlayHeightOverlap <= bottomSpace,
          };
          break;
        case 'left':
        case 'inline-start':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidth,
            top: triggerOffsetTop - overlayHeightOverlap,
            fits:
              overlayWidth <= leftSpace &&
              overlayHeightOverlap <= topSpace &&
              overlayHeightOverlap <= bottomSpace,
          };
          break;
        case 'top span-left':
        case 'block-start span-inline-start':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidthNet,
            top: triggerOffsetTop - overlayHeight,
            fits: overlayHeight <= topSpace && overlayWidthNet <= leftSpace,
          };
          break;
        case 'top span-right':
        case 'block-start span-inline-end':
          result = {
            position,
            left: triggerOffsetLeft,
            top: triggerOffsetTop - overlayHeight,
            fits: overlayHeight <= topSpace && overlayWidthNet <= rightSpace,
          };
          break;
        case 'bottom span-left':
        case 'block-end span-inline-start':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidthNet,
            top: triggerOffsetTop + triggerHeight,
            fits: overlayHeight <= bottomSpace && overlayWidthNet <= leftSpace,
          };
          break;
        case 'bottom span-right':
        case 'block-end span-inline-end':
          result = {
            position,
            left: triggerOffsetLeft,
            top: triggerOffsetTop + triggerHeight,
            fits: overlayHeight <= bottomSpace && overlayWidthNet <= rightSpace,
          };
          break;
        case 'left span-top':
        case 'inline-start span-block-start':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidth,
            top: triggerOffsetTop + triggerHeight - overlayHeight,
            fits: overlayWidth <= leftSpace && overlayHeightNet <= topSpace,
          };
          break;
        case 'left span-bottom':
        case 'inline-start span-block-end':
          result = {
            position,
            left: triggerOffsetLeft - overlayWidth,
            top: triggerOffsetTop,
            fits: overlayWidth <= leftSpace && overlayHeightNet <= bottomSpace,
          };
          break;
        case 'right span-top':
        case 'inline-end span-block-start':
          result = {
            position,
            left: triggerOffsetLeft + triggerWidth,
            top: triggerOffsetTop + triggerHeight - overlayHeight,
            fits: overlayWidth <= rightSpace && overlayHeightNet <= topSpace,
          };
          break;
        case 'right span-bottom':
        case 'inline-end span-block-end':
          result = {
            position,
            left: triggerOffsetLeft + triggerWidth,
            top: triggerOffsetTop,
            fits: overlayWidth <= rightSpace && overlayHeightNet <= bottomSpace,
          };
          break;
      }
      if (result.fits) {
        return result;
      }
      firstPosition ??= result;
    }

    // If no position fits, we return the first one.
    return firstPosition!;
  }

  private _applyOverlayPosition(position: string, left: number, top: number): void {
    const overlay = this._overlay!;
    this._lastPosition = position;
    overlay.style.left = `${left}px`;
    overlay.style.top = `${top}px`;
  }

  /**
   * Only used in polyfill mode.
   * Reads the list of the configured positions from the CSS variables.
   * @private
   */
  private _readPositionsFromCss(): void {
    const overlayStyles = this._usePolyfill ? this._getOverlayStyles() : undefined;
    if (!overlayStyles) {
      return;
    }
    const positions = [
      overlayStyles.getPropertyValue('--sbb-overlay-position-area').trim() || 'block-end',
      ...overlayStyles
        .getPropertyValue('--sbb-overlay-position-try-fallbacks')
        .split(',')
        .map((f) => f.trim())
        .filter((f) => !!f),
    ];

    if (import.meta.env.DEV && positions.some((p) => !supportedPositions.includes(p))) {
      const unsupportedPositions = positions
        .filter((p) => !supportedPositions.includes(p))
        .sort()
        .join(', ');
      throw new Error(
        `Unsupported position-try-fallbacks ${unsupportedPositions} (Supported: ${supportedPositions.join(', ')})`,
      );
    }

    this._positions = positions;
    if (this._lastPosition && !this._positions.includes(this._lastPosition)) {
      this._lastPosition = undefined;
    }
  }
}
