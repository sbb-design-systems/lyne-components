import { isServer, type LitElement } from 'lit';

import type { AbstractConstructor } from './constructor.ts';

export declare class SbbDynamicStylesheetMixinType {
  protected get dynamicStyleSheet(): CSSStyleSheet | null;
  protected get dynamicHostStyles(): Map<string, string>;
}

class HostStylesMap extends Map<string, string> {
  public constructor(private _host: SbbDynamicStylesheetMixinType) {
    super();
  }

  public override set(key: string, value: string): this {
    super.set(key, value);
    this.updateHostStyles();
    return this;
  }

  public override delete(key: string): boolean {
    const result = super.delete(key);
    this.updateHostStyles();
    return result;
  }

  public override clear(): void {
    super.clear();
    this.updateHostStyles();
  }

  /** @internal **/
  public updateHostStyles(): void {
    const cssRule = this.size
      ? `:host { ${Array.from(this, ([property, value]) => `${property}: ${value};`).join('')} }`
      : '';
    this._host['dynamicStyleSheet']?.replaceSync(cssRule);
  }
}

/**
 * Mixin for encapsulating the dynamic stylesheet logic.
 * This is used in components that need to dynamically update their stylesheets.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export const SbbDynamicStylesheetMixin = <T extends AbstractConstructor<LitElement>>(
  superClass: T,
): AbstractConstructor<SbbDynamicStylesheetMixinType> & T => {
  abstract class SbbDynamicStylesheetElement
    extends superClass
    implements Partial<SbbDynamicStylesheetMixinType>
  {
    protected get dynamicStyleSheet(): CSSStyleSheet | null {
      return this._dynamicStyleSheet ?? null;
    }
    private _dynamicStyleSheet: CSSStyleSheet | null = null;

    /**
     * Host styles map that is used to update the dynamic stylesheet.
     * Any mutation of the map overrides previously assigned styles (e.g. by call of replaceSync()).
     * Due to this, this property is mutually exclusive with the dynamicStyleSheet property and should not be used together.
     */
    protected get dynamicHostStyles(): Map<string, string> {
      return (this._dynamicHostStyles ??= new HostStylesMap(
        this as unknown as SbbDynamicStylesheetMixinType,
      ));
    }
    private _dynamicHostStyles?: HostStylesMap;

    protected override createRenderRoot(): HTMLElement | DocumentFragment {
      const renderRoot = super.createRenderRoot();

      if (!isServer) {
        this._dynamicStyleSheet = new CSSStyleSheet();
        this._dynamicHostStyles?.updateHostStyles();

        // In theory renderRoot could also be something else than shadowRoot in which case the
        // optional chaining access should be safe.
        (renderRoot as ShadowRoot).adoptedStyleSheets?.push(this._dynamicStyleSheet);
      }

      return renderRoot;
    }
  }

  return SbbDynamicStylesheetElement as unknown as AbstractConstructor<SbbDynamicStylesheetMixinType> &
    T;
};
