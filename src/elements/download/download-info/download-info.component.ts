import {
  type CSSResultGroup,
  html,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';

import {
  type DateAdapter,
  defaultDateAdapter,
  forceType,
  i18nNonAccessible,
  omitEmptyConverter,
  readConfig,
  SbbElement,
  type SbbLanguage,
  SbbLanguageMixin,
  SbbPropertyWatcherController,
} from '../../core.ts';

import style from './download-info.scss?inline';

const fileSizeSuffixes = ['B', 'KB', 'MB', 'GB', 'TB'];

/**
 * It displays metadata of a document; used within a `sbb-download`.
 */
export class SbbDownloadInfoElement extends SbbLanguageMixin(SbbElement) {
  public static override readonly elementName: string = 'sbb-download-info';
  public static override styles: CSSResultGroup = [unsafeCSS(style)];

  /**
   * The type of the document (e.g. `PDF`). Falls back to the extension of the
   * parent `sbb-download`.
   */
  @forceType()
  @property({ converter: omitEmptyConverter })
  public accessor type: string = '';

  /**
   * The size of the document. If the value contains non-numeric characters it
   * is rendered as is, otherwise it is interpreted as a number of bytes and
   * shortened to the closest unit.
   */
  @forceType()
  @property({ converter: omitEmptyConverter })
  public accessor size: string = '';

  /** The date of the latest change of the document, as an ISO 8601 string. */
  @forceType()
  @property({ converter: omitEmptyConverter })
  public accessor changed: string = '';

  /** Whether the document is not accessible. */
  @forceType()
  @property({ attribute: 'non-accessible', type: Boolean })
  public accessor nonAccessible: boolean = false;

  private _dateAdapter: DateAdapter = readConfig().datetime?.dateAdapter ?? defaultDateAdapter;

  private _resolvedType: string = '';
  private _typeRedundant: boolean = false;
  private _resolvedSize: string = '';
  private _resolvedChanged: string = '';
  private _inheritedLanguage?: SbbLanguage;
  private _ownLanguage: string | null = null;

  public constructor() {
    super();

    // The sbb-download-info component will be linked in the download-component with ariaDescribedByElements.
    /** @internal */
    this.internals.ariaHidden = 'true';

    // The type and language can be derived from the parent download.
    this.addController(
      new SbbPropertyWatcherController(this, () => this.closest('sbb-download'), {
        href: () => this.requestUpdate(),
        label: () => this.requestUpdate(),
        langOverride: (download) => this._syncParentLanguage(download.langOverride),
      }),
    );
  }

  public override connectedCallback(): void {
    super.connectedCallback();

    // Default to the `info` slot of the parent `sbb-download`, so consumers can
    // place the element in the unnamed slot without setting the slot manually.
    this.slot ||= 'info';

    // The type and language are derived from the parent download, so re-resolve
    // them whenever the element is (re)connected, e.g. when moved between different downloads.
    this._syncParentLanguage(this.closest('sbb-download')?.langOverride);
    this.requestUpdate();
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    this._syncParentLanguage(this.closest?.('sbb-download')?.langOverride);

    // The type and its redundancy are derived from the parent download, which
    // is not a reactive property of this element, so they are resolved on every
    // update.
    this._resolvedType = this._resolveType();
    this._typeRedundant = this._isTypeRedundant();

    // The formatted size and date only depend on their own property, so they
    // are recomputed solely when that property changes (and not, for example,
    // on a language change).
    if (changedProperties.has('size')) {
      this._resolvedSize = this._resolveSize();
    }

    if (changedProperties.has('changed')) {
      this._resolvedChanged = this._resolveChanged();
    }
  }

  private _syncParentLanguage(language: SbbLanguage | undefined): void {
    const currentLanguage = this.getAttribute('lang');
    if (this._inheritedLanguage && currentLanguage !== this._inheritedLanguage) {
      this._ownLanguage = currentLanguage;
    } else if (!this._inheritedLanguage && language) {
      this._ownLanguage = currentLanguage;
    }

    if (language) {
      this._inheritedLanguage = language;
      if (currentLanguage !== language) {
        this.lang = language;
      }
    } else if (this._inheritedLanguage) {
      this._inheritedLanguage = undefined;
      if (this._ownLanguage === null) {
        this.removeAttribute('lang');
      } else {
        this.setAttribute('lang', this._ownLanguage);
      }
      this._ownLanguage = null;
    }
  }

  /** Resolves the type, falling back to the extension of the parent download's
   * href.
   */
  private _resolveType(): string {
    return this.type || (this.closest?.('sbb-download')?.fileExtension.toUpperCase() ?? '');
  }

  /**
   * Whether the type is already conveyed by the parent download's label.
   * When the parent download has no explicit `label`, it falls back to the file
   * name (e.g. `some-file.pdf`), which already includes the extension. In that
   * case the type is redundant for assistive technology.
   */
  private _isTypeRedundant(): boolean {
    const parent = this.closest?.('sbb-download');
    return !!parent && !parent.label && !!parent.fileExtension;
  }

  /**
   * Formats the size, shortening a pure number of bytes to the closest unit.
   */
  private _resolveSize(): string {
    const size = this.size.trim();
    if (!size || !/^\d+$/.test(size)) {
      return size;
    }

    const bytes = Number(size);
    if (bytes <= 0) {
      return `0 ${fileSizeSuffixes[0]}`;
    }

    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), fileSizeSuffixes.length - 1);
    return `${(bytes / 1024 ** i).toFixed(0)} ${fileSizeSuffixes[i]}`;
  }

  /**
   * Formats the ISO 8601 change date using the configured date adapter, or
   * renders it as is if invalid.
   */
  private _resolveChanged(): string {
    if (!this.changed) {
      return '';
    }

    const date = this._dateAdapter.deserialize(this.changed);

    // Render the raw value as is when it is not a valid ISO 8601 date.
    if (!this._dateAdapter.isValid(date)) {
      return this.changed;
    }

    return this._dateAdapter.format(date, { weekdayStyle: 'none' });
  }

  protected override render(): TemplateResult {
    const separator = ', ';
    const items = [
      this._resolvedType,
      this._resolvedSize,
      this.nonAccessible ? i18nNonAccessible[this.lang] : '',
      this._resolvedChanged,
    ].filter(Boolean);

    this.internals.ariaLabel = items
      .slice(this._typeRedundant && this._resolvedType ? 1 : 0)
      .join(separator);

    return html`${items.join(separator)}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-download-info': SbbDownloadInfoElement;
  }
}
