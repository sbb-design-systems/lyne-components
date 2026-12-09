import { isServer, type LitElement, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import { readConfig } from '../config/config.ts';

import type { AbstractConstructor } from './constructor.ts';

export const SBB_SUPPORTED_LANGUAGES = ['en', 'de', 'fr', 'it'] as const;
export const SBB_DEFAULT_LANGUAGE = 'en';

export type SbbLanguage = (typeof SBB_SUPPORTED_LANGUAGES)[number];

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
  public accessor lang: SbbLanguage;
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
    private _languageOverride?: SbbLanguage;
    private _previousLanguage?: SbbLanguage;
    private _unsubscribeLanguage?: () => void;

    /**
     * Component language, checked against supported languages.
     */
    @property()
    public override set lang(value: string) {
      if (value) {
        this.setAttribute('lang', value);
        const normalized = value?.split('-')[0];
        this._languageOverride = SBB_SUPPORTED_LANGUAGES.find(
          (supported: SbbLanguage): boolean => supported === normalized,
        );
      } else {
        this.removeAttribute('lang');
        this._languageOverride = undefined;
      }
    }

    public override get lang(): SbbLanguage {
      return this._languageOverride ?? resolveSbbLanguage();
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
     * Called before rendering when the resolved language changes, including on first connection.
     */
    protected languageChanged(_previousLanguage: SbbLanguage | undefined): void {}

    protected override willUpdate(changedProperties: PropertyValues<this>): void {
      super.willUpdate(changedProperties);
      if (this.isConnected && !isServer) {
        this._updateLanguage(true);
      }
    }

    private _updateLanguage(requestUpdate: boolean): void {
      const currentLanguage = this.lang;
      if (this._previousLanguage === currentLanguage) {
        return;
      }
      const previousLanguage = this._previousLanguage;
      this._previousLanguage = currentLanguage;
      this.languageChanged(previousLanguage);
      if (requestUpdate) {
        this.requestUpdate();
      }
    }
  }

  return SbbLanguageElement as unknown as AbstractConstructor<SbbLanguageMixinType> & T;
};
