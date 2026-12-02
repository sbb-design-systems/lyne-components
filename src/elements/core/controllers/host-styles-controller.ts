import { isServer, type ReactiveController, type ReactiveControllerHost } from 'lit';

/**
 * This controller applies a constructed CSSStyleSheet and keeps the style map synchronized with it.
 */
export class SbbHostStylesController extends Map<string, string> implements ReactiveController {
  private _styleSheet?: CSSStyleSheet;

  public constructor(private _host: HTMLElement & ReactiveControllerHost) {
    super();
    this._host.addController(this);
  }

  public hostConnected(): void {
    if (
      !isServer &&
      this._styleSheet &&
      !this._host.shadowRoot?.adoptedStyleSheets.includes(this._styleSheet)
    ) {
      this._host.shadowRoot?.adoptedStyleSheets.push(this._styleSheet);
    }
  }

  public override set(key: string, value: string): this {
    super.set(key, value);
    this._updateHostStyles();
    return this;
  }

  public override delete(key: string): boolean {
    const result = super.delete(key);
    this._updateHostStyles();
    return result;
  }

  public override clear(): void {
    super.clear();
    this._updateHostStyles();
  }

  private _updateHostStyles(): void {
    if (isServer) {
      return;
    } else if (!this._styleSheet) {
      this._styleSheet = new CSSStyleSheet();
      this._host.shadowRoot?.adoptedStyleSheets.push(this._styleSheet);
    }

    const cssRule = this.size
      ? `:host { ${Array.from(this, ([property, value]) => `${property}: ${value};`).join('')} }`
      : '';

    this._styleSheet.replaceSync(cssRule);
  }
}
