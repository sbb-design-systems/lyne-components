import { isServer, type LitElement, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import { readConfig } from '../config/config.ts';

import type { AbstractConstructor } from './constructor.ts';

export const SBB_SUPPORTED_LANGUAGES = ['en', 'de', 'fr', 'it'] as const;
export const SBB_DEFAULT_LANGUAGE = 'en';

export type SbbLanguage = (typeof SBB_SUPPORTED_LANGUAGES)[number];

export class SbbLanguageChangeEvent extends Event {
  private readonly _previousLanguage: SbbLanguage | undefined;

  public get previousLanguage(): SbbLanguage | undefined {
    return this._previousLanguage;
  }

  public constructor(previousLanguage: SbbLanguage | undefined) {
    super('languagechange', { composed: true });
    this._previousLanguage = previousLanguage;
  }
}

const languageMixinMarker = Symbol('SbbLanguageMixin');
const hasLanguageMixin = <T extends AbstractConstructor<LitElement>>(
  superClass: T,
): superClass is AbstractConstructor<SbbLanguageMixinType> & T => languageMixinMarker in superClass;

const languageListeners = new Set<() => void>();
const languageObserver = !isServer
  ? new MutationObserver((mutations) => {
      if (mutations[0].oldValue !== document.documentElement.getAttribute('lang')) {
        languageListeners.forEach((listener) => listener());
      }
    })
  : null;

/**
 * Resolve a language using the element value, global configuration and document language.
 * Unsupported languages fall back to English.
 */
export function resolveSbbLanguage(language?: string): SbbLanguage {
  const value =
    language ||
    (readConfig().language ?? (isServer ? null : document.documentElement.getAttribute('lang'))) ||
    SBB_DEFAULT_LANGUAGE;
  const normalized = value.split('-')[0];
  return (
    SBB_SUPPORTED_LANGUAGES.find((supported: SbbLanguage): boolean => supported === normalized) ??
    SBB_DEFAULT_LANGUAGE
  );
}

/** @internal */
export function subscribeToDocumentLanguage(listener: () => void): () => void {
  if (isServer) {
    return () => {};
  }
  if (!languageListeners.size) {
    languageObserver!.observe(document.documentElement, {
      attributeFilter: ['lang'],
      attributeOldValue: true,
    });
  }
  languageListeners.add(listener);
  return () => {
    languageListeners.delete(listener);
    if (!languageListeners.size) {
      languageObserver!.disconnect();
    }
  };
}

export declare class SbbLanguageMixinType {
  /** Component language, checked against supported languages. */
  public set lang(value: string);
  public get lang(): SbbLanguage;
  /**
   * The explicitly set language, as opposed to `lang` which always returns a resolved value.
   * @internal
   */
  public readonly langOverride: SbbLanguage | undefined;
  /** @internal */
  public setInheritedLanguage(language: SbbLanguage | undefined): void;
  /**
   * Called whenever the resolved language changes, including the initial resolution.
   * Also runs during SSR, so it should be used to update language dependent state.
   * @internal
   */
  protected languageChanged(previousLanguage: SbbLanguage | undefined): void;
}

/**
 * Resolve the component language and react to changes.
 * A non-empty lang property takes precedence over global configuration and the document language.
 * The lang property returns the resolved language.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export const SbbLanguageMixin = <T extends AbstractConstructor<LitElement>>(
  superClass: T,
): AbstractConstructor<SbbLanguageMixinType> & T => {
  if (hasLanguageMixin(superClass) && import.meta.env.DEV) {
    throw new Error(
      `The \`SbbLanguageMixin\` is already imported in \`${superClass.name}\`; check your mixin chain.`,
    );
  }

  abstract class SbbLanguageElement extends superClass implements Partial<SbbLanguageMixinType> {
    public static readonly [languageMixinMarker] = true;
    private _langOverride: SbbLanguage | undefined;
    private _inheritedLanguage: SbbLanguage | undefined;
    private _previousLanguage: SbbLanguage | undefined;
    private _unsubscribeLanguage?: () => void;
    // A shadow root available at construction time has been rendered on the server.
    private _hydrating = !isServer && !!this.shadowRoot;

    /** Component language, checked against supported languages. */
    @property({ hasChanged: () => true })
    public override set lang(value: string) {
      if (value) {
        this.setAttribute('lang', value);
        this._langOverride = resolveSbbLanguage(value);
      } else {
        this.removeAttribute('lang');
        this._langOverride = undefined;
      }
    }

    public override get lang(): SbbLanguage {
      if (this._hydrating) {
        // Hydration must render the same content as the server, which neither knows the
        // document language nor the language inherited from a parent.
        return (
          this._langOverride ?? resolveSbbLanguage(readConfig().language || SBB_DEFAULT_LANGUAGE)
        );
      }
      return this._inheritedLanguage ?? this._langOverride ?? resolveSbbLanguage();
    }

    /**
     * The explicitly set language, as opposed to `lang` which always returns a resolved value.
     * @internal
     */
    public get langOverride(): SbbLanguage | undefined {
      return this._langOverride;
    }

    /**
     * Applies the language of a parent component, which takes precedence over the own language.
     * The `lang` attribute is not changed, so the own language is restored when released.
     * @internal
     */
    public setInheritedLanguage(language: SbbLanguage | undefined): void {
      if (this._inheritedLanguage === language) {
        return;
      }
      const previousLanguage = this.lang;
      this._inheritedLanguage = language;
      this.requestUpdate('lang', previousLanguage);
    }

    public override connectedCallback(): void {
      super.connectedCallback();
      if (isServer) {
        return;
      }
      this._unsubscribeLanguage = subscribeToDocumentLanguage(() => this._updateLanguage(true));
      this._updateLanguage(this._previousLanguage !== undefined);
    }

    public override disconnectedCallback(): void {
      super.disconnectedCallback();
      this._unsubscribeLanguage?.();
      this._unsubscribeLanguage = undefined;
    }

    /**
     * Called whenever the resolved language changes, including the initial resolution.
     * Also runs during SSR, so it should be used to update language dependent state.
     * @internal
     */
    protected languageChanged(_previousLanguage: SbbLanguage | undefined): void {}

    protected override willUpdate(changedProperties: PropertyValues<this>): void {
      super.willUpdate(changedProperties);
      // During SSR, `willUpdate` is the only lifecycle hook called after attributes are applied.
      if (isServer) {
        this._updateLanguage(false);
      } else if (this.isConnected) {
        this._updateLanguage(true);
      }
    }

    protected override update(changedProperties: PropertyValues<this>): void {
      super.update(changedProperties);
      if (this._hydrating) {
        this._hydrating = false;
        // Lit does not patch values differing from the server rendered content during hydration,
        // so the client language has to be applied in a subsequent update.
        this.updateComplete.then(() => {
          if (this.isConnected) {
            this._updateLanguage(true);
          }
        });
      }
    }

    private _updateLanguage(requestUpdate: boolean): void {
      const currentLanguage = this.lang;
      if (this._previousLanguage === currentLanguage) {
        return;
      }
      // FIXME: the name of this variable appears as event name in the readme
      //  due to a bug in the custom-elements-manifest library.
      //  https://github.com/open-wc/custom-elements-manifest/issues/149
      const languagechange = this._previousLanguage;
      this._previousLanguage = currentLanguage;
      this.languageChanged(languagechange);
      if (isServer) {
        return;
      }
      /**
       * Emits whenever the component or document `lang` is changed.
       * @internal
       */
      this.dispatchEvent(new SbbLanguageChangeEvent(languagechange));
      if (requestUpdate) {
        this.requestUpdate();
      }
    }
  }

  return SbbLanguageElement as unknown as AbstractConstructor<SbbLanguageMixinType> & T;
};

declare global {
  interface HTMLElementEventMap {
    languagechange: SbbLanguageChangeEvent;
  }
}
