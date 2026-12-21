import { isServer, type ReactiveController, type ReactiveControllerHost } from 'lit';

import type { SbbElement } from '../base-elements/element.ts';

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

/**
 * Selected track of the position-area grid in one axis.
 * The grid is formed by the viewport edges and the anchor edges (start | center | end).
 */
type SbbPositionAreaTrack = 'start' | 'center' | 'end' | 'span-start' | 'span-end';

const positionAreaTracks: { [key: string]: { x: SbbPositionAreaTrack; y: SbbPositionAreaTrack } } =
  {
    top: { x: 'center', y: 'start' },
    bottom: { x: 'center', y: 'end' },
    left: { x: 'start', y: 'center' },
    right: { x: 'end', y: 'center' },
    'top span-left': { x: 'span-start', y: 'start' },
    'top span-right': { x: 'span-end', y: 'start' },
    'bottom span-left': { x: 'span-start', y: 'end' },
    'bottom span-right': { x: 'span-end', y: 'end' },
    'left span-top': { x: 'start', y: 'span-start' },
    'left span-bottom': { x: 'start', y: 'span-end' },
    'right span-top': { x: 'end', y: 'span-start' },
    'right span-bottom': { x: 'end', y: 'span-end' },
  };

// Maps the logical positions (in LTR) to their physical equivalent.
const logicalToPhysicalPosition: { [key: string]: string } = {
  'block-start': 'top',
  'block-end': 'bottom',
  'inline-start': 'left',
  'inline-end': 'right',
  'block-start span-inline-start': 'top span-left',
  'block-start span-inline-end': 'top span-right',
  'block-end span-inline-start': 'bottom span-left',
  'block-end span-inline-end': 'bottom span-right',
  'inline-start span-block-start': 'left span-top',
  'inline-start span-block-end': 'left span-bottom',
  'inline-end span-block-start': 'right span-top',
  'inline-end span-block-end': 'right span-bottom',
};

/**
 * The area of the overlay in one axis, how the overlay is aligned within it,
 * the available space for sizing the overlay and the limits (viewport) for shifting it.
 */
interface SbbPositionAreaAxis {
  start: number;
  end: number;
  align: 'start' | 'center' | 'end';
  available: number;
  limitStart: number;
  limitEnd: number;
}

/**
 * Resolves the area of the overlay in one axis, following the native CSS anchor positioning.
 * The grid lines are the viewport start, the anchor start, the anchor end and the viewport end.
 * If the anchor exceeds the viewport, the grid is extended to the anchor edges.
 */
const resolvePositionAreaAxis = (
  track: SbbPositionAreaTrack,
  anchorStart: number,
  anchorEnd: number,
  viewportSize: number,
): SbbPositionAreaAxis => {
  const limitStart = Math.min(0, anchorStart);
  const limitEnd = Math.max(viewportSize, anchorEnd);
  const area = (
    start: number,
    end: number,
    align: SbbPositionAreaAxis['align'],
    available = end - start,
  ): SbbPositionAreaAxis => ({ start, end, align, available, limitStart, limitEnd });

  switch (track) {
    case 'start':
      return area(limitStart, anchorStart, 'end');
    case 'end':
      return area(anchorEnd, limitEnd, 'start');
    case 'span-start':
      return area(limitStart, anchorEnd, 'end');
    case 'span-end':
      return area(anchorStart, limitEnd, 'start');
    case 'center':
      // Being centered on the anchor, the overlay can use the whole viewport.
      return area(anchorStart, anchorEnd, 'center', limitEnd - limitStart);
  }
};

/**
 * Aligns the overlay within its area. If the overlay overflows the area,
 * it is shifted to stay within the viewport, like the native default overflow alignment
 * of absolutely positioned elements (https://drafts.csswg.org/css-align-3/#auto-safety-position).
 */
const alignInPositionArea = (axis: SbbPositionAreaAxis, size: number): number => {
  const areaSize = axis.end - axis.start;
  const position =
    axis.align === 'start'
      ? axis.start
      : axis.align === 'end'
        ? axis.end - size
        : axis.start + (areaSize - size) / 2;

  if (size <= areaSize) {
    return position;
  } else if (size <= axis.limitEnd - axis.limitStart) {
    // Cover the area while staying within the viewport.
    return Math.min(
      Math.max(position, axis.limitStart, axis.end - size),
      axis.start,
      axis.limitEnd - size,
    );
  }
  return axis.limitStart;
};
let nextId = 0;

/**
 * Controller for managing overlays positioning. Also acts as a polyfill when native
 * CSS Anchor Positioning is not supported (enough).
 * Applies unique anchor names when using native CSS Anchor Positioning
 * or calculates and applies correct positions in polyfill mode.
 *
 * Also, the controller sets the physical side, where the overlay is currently placed
 * relative to the anchor, as custom state (`:state(position-top)`, `:state(position-bottom)`, `:state(position-left)`
 * or `:state(position-right)`).
 * This can be used to apply specific styles based on the current position of the overlay.
 *
 * In polyfill mode, the available space of the position area caps the overlay's existing
 * `max-width` and `max-height`. The controller restores author-defined inline limits on disconnect.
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
  private readonly _overlay: ReactiveControllerHost & SbbElement;
  private _abortController?: AbortController;
  private _anchor?: HTMLElement;
  private _overlayStyles?: CSSStyleDeclaration;
  private _frame?: ReturnType<typeof requestAnimationFrame>;
  private _anchorName = `--sbb-overlay-anchor-${++nextId}`;
  private _positions: string[] = [];
  private _lastPosition?: string;
  private _side?: 'top' | 'bottom' | 'left' | 'right';
  private readonly _sizeCaps = new Map<
    'max-width' | 'max-height',
    { original: string; priority: string; applied: string }
  >();

  /** Get the current position. (e.g. block-end, block-start, etc.) */
  public get currentPosition(): string {
    if (this._usePolyfill) {
      return this._lastPosition ?? this._positions[0] ?? '';
    } else {
      this._overlayStyles ??= getComputedStyle(this._overlay);
      return this._overlayStyles.getPropertyValue('position-area');
    }
  }

  public constructor(
    // TODO(breaking-change): replace HtmlElement with SbbElement`
    host: ReactiveControllerHost & HTMLElement,
    private _usePolyfill = !cssAnchorPositionSupported,
  ) {
    host.addController(this);
    this._overlay = host as SbbElement;
  }

  public hostConnected(): void {
    if (!this._usePolyfill) {
      this._overlay.style.setProperty('position-anchor', this._anchorName);
    } else {
      // Reset the 'position-area' value to avoid any unwanted side effect when using the polyfill.
      this._overlay.style.setProperty('position-area', 'initial');
    }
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
    this._anchor = anchor;

    if (!this._usePolyfill) {
      this._anchor.style.setProperty('anchor-name', this._anchorName!);
    }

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
    this._resizeObserver.observe(this._overlay, { box: 'border-box' });
  }

  public disconnect(): void {
    this._anchor?.style.removeProperty('anchor-name');
    this._anchor = undefined;
    this._abortController?.abort();
    this._resizeObserver.disconnect();
    this._restoreSizeLimits();
  }

  private _requestCalculatePosition(): void {
    this._frame ??= requestAnimationFrame(() => {
      this._calculatePosition();
      this._frame = undefined;
    });
  }

  private _calculatePosition(): void {
    if (!this._anchor) {
      return;
    }

    if (this._usePolyfill) {
      this._calculatePolyfillPosition();
    } else {
      this._updateSideState();
    }
  }

  private _updateSideState(): void {
    const side = this._resolvePositionSide();
    if (side === this._side) {
      return;
    }
    if (this._side) {
      this._overlay['toggleState']?.(`position-${this._side}`, false);
    }
    this._side = side;
    if (side) {
      this._overlay['toggleState']?.(`position-${side}`, true);
    }
  }

  /**
   * Resolves the physical side of a position-area value (e.g. 'block-start span-inline-end' -> 'top').
   * Handles logical, physical and shorthand ('start', 'end') keywords.
   */
  private _resolvePositionSide(): SbbOverlayPositionController['_side'] {
    const isRtl = this._overlay.matches(':dir(rtl)');
    const tokens = this.currentPosition
      .trim()
      .split(/\s+/)
      .filter((t) => !!t);
    for (let i = 0; i < tokens.length; i++) {
      switch (tokens[i]) {
        case 'top':
        case 'block-start':
        case 'y-start':
          return 'top';
        case 'bottom':
        case 'block-end':
        case 'y-end':
          return 'bottom';
        case 'left':
          return 'left';
        case 'right':
          return 'right';
        case 'inline-start':
        case 'x-start':
          return isRtl ? 'right' : 'left';
        case 'inline-end':
        case 'x-end':
          return isRtl ? 'left' : 'right';
        // In the two-value syntax, 'start' and 'end' refer to the block axis first, then the inline axis.
        case 'start':
          return i === 0 ? 'top' : isRtl ? 'right' : 'left';
        case 'end':
          return i === 0 ? 'bottom' : isRtl ? 'left' : 'right';
      }
    }
    return undefined;
  }

  /**
   * Emulates the native CSS anchor positioning:
   * - The first position, where the overlay fits into its area, is used. If none fits, the first one is used.
   * - The available space of the area caps any existing max-width and max-height.
   * - If the overlay overflows its area, it is shifted to stay within the viewport.
   */
  private _calculatePolyfillPosition(): void {
    const overlayStyle = this._overlay.style;
    // The overlay is positioned relative to the viewport (excluding scrollbars).
    const { clientWidth: viewportWidth, clientHeight: viewportHeight } = document.documentElement;
    const anchorRect = this._anchor!.getBoundingClientRect();
    const isRtl = this._overlay.matches(':dir(rtl)');

    overlayStyle.setProperty('--sbb-overlay-controller-trigger-height', `${anchorRect.height}px`);
    overlayStyle.setProperty('--sbb-overlay-controller-trigger-width', `${anchorRect.width}px`);

    // Measure the overlay at the start of the viewport, so that it can use the whole available space.
    // `right` and `bottom` have to be reset, as otherwise `left` would be ignored in RTL (e.g. by `inset: 0` of popovers).
    overlayStyle.left = '0px';
    overlayStyle.top = '0px';
    overlayStyle.right = 'auto';
    overlayStyle.bottom = 'auto';

    const resolveAreas = (position: string): { x: SbbPositionAreaAxis; y: SbbPositionAreaAxis } => {
      // If rtl is enabled, we map the logical position to their RTL equivalent. (e.g. 'inline-start' -> 'inline-end')
      const mappedPosition =
        isRtl && logicalSupportedPositions.includes(position)
          ? rtlPositionMapping[position]
          : position;
      const tracks =
        positionAreaTracks[logicalToPhysicalPosition[mappedPosition] ?? mappedPosition] ??
        positionAreaTracks['bottom'];
      return {
        x: resolvePositionAreaAxis(tracks.x, anchorRect.left, anchorRect.right, viewportWidth),
        y: resolvePositionAreaAxis(tracks.y, anchorRect.top, anchorRect.bottom, viewportHeight),
      };
    };

    const applyPosition = (
      position: string,
    ): { x: SbbPositionAreaAxis; y: SbbPositionAreaAxis; width: number; height: number } => {
      this._restoreSizeLimits();
      const { x, y } = resolveAreas(position);
      // The side can change the author-defined limits as well as the size of the overlay.
      this._lastPosition = position;
      this._updateSideState();
      this._applySizeCap('max-width', x.available);
      this._applySizeCap('max-height', y.available);
      return { x, y, ...this._measureOverlaySize() };
    };

    // Like native, a position fits if the overlay, limited to the available space, does not overflow it
    // (e.g. due to a minimum size).
    let result = undefined;
    for (const position of this._positions) {
      const candidate = applyPosition(position);
      if (
        candidate.width <= Math.ceil(candidate.x.available) &&
        candidate.height <= Math.ceil(candidate.y.available)
      ) {
        result = candidate;
        break;
      }
    }
    // If no position fits, we use the first one.
    result ??= applyPosition(this._positions[0]);

    const left = alignInPositionArea(result.x, result.width);
    const top = alignInPositionArea(result.y, result.height);
    overlayStyle.left = `${left}px`;
    overlayStyle.top = `${top}px`;
    // If the overlay exceeds the viewport (only possible if the anchor exceeds it),
    // we have to extend the available space to avoid shrinking the overlay.
    const right = viewportWidth - left - result.width;
    const bottom = viewportHeight - top - result.height;
    overlayStyle.right = right < 0 ? `${right}px` : 'auto';
    overlayStyle.bottom = bottom < 0 ? `${bottom}px` : 'auto';
  }

  private _applySizeCap(property: 'max-width' | 'max-height', available: number): void {
    const style = this._overlay.style;
    const limit = getComputedStyle(this._overlay).getPropertyValue(property);
    const cap = `${available}px`;
    let value = limit === 'none' ? cap : `min(${limit}, ${cap})`;
    if (!CSS.supports(property, value)) {
      // Intrinsic sizing keywords cannot be used in min(). Keep the limit if the box already fits.
      const { width, height } = this._measureOverlaySize();
      if ((property === 'max-width' ? width : height) <= available) {
        return;
      }
      value = cap;
    }

    const original = style.getPropertyValue(property);
    const priority = style.getPropertyPriority(property);
    // The combined limit must take precedence over author !important rules too.
    style.setProperty(property, value, 'important');
    this._sizeCaps.set(property, { original, priority, applied: style.getPropertyValue(property) });
  }

  private _restoreSizeLimits(): void {
    const style = this._overlay.style;
    for (const [property, { original, priority, applied }] of this._sizeCaps) {
      if (
        style.getPropertyValue(property) === applied &&
        style.getPropertyPriority(property) === 'important'
      ) {
        style.setProperty(property, original, priority);
      }
    }
    this._sizeCaps.clear();
  }

  private _measureOverlaySize(): { width: number; height: number } {
    // Resolved CSS dimensions preserve fractional layout sizes without including transforms.
    const style = getComputedStyle(this._overlay);
    let width = parseFloat(style.width);
    let height = parseFloat(style.height);
    if (style.boxSizing === 'content-box') {
      width +=
        parseFloat(style.paddingLeft) +
        parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) +
        parseFloat(style.borderRightWidth);
      height +=
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth);
      // Chromium can exclude classic scrollbars from resolved content-box dimensions.
      // Recover those pixels from the offsets without rounding away the fractional size.
      width += Math.max(0, this._overlay.offsetWidth - Math.round(width));
      height += Math.max(0, this._overlay.offsetHeight - Math.round(height));
    }
    return { width, height };
  }

  /**
   * Only used in polyfill mode.
   * Reads the list of the configured positions from the CSS variables.
   * @private
   */
  private _readPositionsFromCss(): void {
    if (!this._usePolyfill) {
      return;
    }
    this._overlayStyles ??= getComputedStyle(this._overlay);
    const positions = [
      this._overlayStyles.getPropertyValue('--sbb-overlay-position-area') || 'block-end',
      ...this._overlayStyles
        .getPropertyValue('--sbb-overlay-position-try-fallbacks')
        .split(',')
        .map((f) => f.trim())
        // 'none' means no fallbacks.
        .filter((f) => !!f && f !== 'none'),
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
