import { type CSSResultGroup, type PropertyValues, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';

import {
  i18nOccupancy,
  SbbDarkModeController,
  SbbLanguageMixin,
  SbbMediaMatcherController,
  SbbMediaQueryForcedColors,
  SbbNegativeMixin,
  type SbbOccupancy,
} from '../core.ts';
import { SbbIconBase } from '../icon.pure.ts';

import style from './timetable-occupancy-icon.scss?inline';

/**
 * It displays a wagon's occupancy icon.
 */
export class SbbTimetableOccupancyIconElement extends SbbLanguageMixin(
  SbbNegativeMixin(SbbIconBase),
) {
  public static override readonly elementName: string = 'sbb-timetable-occupancy-icon';
  public static override styles: CSSResultGroup = [unsafeCSS(style)];

  /** Wagon occupancy. */
  @property() public accessor occupancy: SbbOccupancy = 'none';

  private _mediaMatcher = new SbbMediaMatcherController(this, {
    [SbbMediaQueryForcedColors]: (matches) => {
      this._forcedColors = matches;
      this._setNameAndAriaLabel();
    },
  });
  private _darkModeController = new SbbDarkModeController(this, () => this._setNameAndAriaLabel());

  private _forcedColors: boolean = this._mediaMatcher.matches(SbbMediaQueryForcedColors) ?? false;

  public constructor() {
    super();
    this.addEventListener('languagechange', () => {
      this._setAriaLabel();
    });
  }

  private async _setNameAndAriaLabel(): Promise<void> {
    if (!this.occupancy) {
      return;
    }

    let icon = `utilization-${this.occupancy}`;
    if (this._forcedColors) {
      icon += '-high-contrast';
    } else if (this.negative || this._darkModeController.matches()) {
      icon += '-negative';
    }

    await this.loadSvgIcon(icon);
  }

  protected override async fetchSvgIcon(namespace: string, name: string): Promise<string> {
    this._setAriaLabel();
    return super.fetchSvgIcon(namespace, name);
  }

  private _setAriaLabel(): void {
    this.internals.ariaLabel = (i18nOccupancy[this.occupancy] as Record<string, string>)?.[
      this.lang
    ];
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this._setNameAndAriaLabel();
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has('occupancy') || changedProperties.has('negative')) {
      this._setNameAndAriaLabel();
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-timetable-occupancy-icon': SbbTimetableOccupancyIconElement;
  }
}
