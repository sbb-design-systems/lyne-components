import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { elementInternalsSpy, fixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';
import type { SbbDownloadElement } from '../download/download.component.ts';

import { SbbDownloadInfoElement } from './download-info.component.ts';

import '../../download.ts';

describe(`sbb-download-info`, () => {
  let element: SbbDownloadInfoElement;
  const elementInternals = elementInternalsSpy();

  beforeEach(async () => {
    element = await fixture(html`<sbb-download-info></sbb-download-info>`);
  });

  it('renders', async () => {
    assert.instanceOf(element, SbbDownloadInfoElement);
  });

  it('renders provided values in order, skipping empty ones', async () => {
    element.type = 'FOO';
    element.nonAccessible = true;
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('FOO, not accessible');
  });

  it('uses the parent language and restores the info language when the override is removed', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download lang="fr">
        <sbb-download-info lang="it-CH" non-accessible></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    const assertLabel = (label: string): void => {
      expect(info.shadowRoot!.textContent!.trim()).to.equal(label);
      expect(elementInternals.get(info)!.ariaLabel).to.equal(label);
    };

    await waitForLitRender(download);
    assertLabel('non accessible');
    expect(info.lang).to.equal('fr');
    download.lang = 'de';
    await waitForLitRender(download);
    assertLabel('nicht barrierefrei');
    download.removeAttribute('lang');
    await waitForLitRender(download);
    assertLabel('non accessibile');
    expect(info.lang).to.equal('it');
    expect(info.getAttribute('lang')).to.equal('it-CH');
  });

  it('restores a language set on the info while the parent overrides it', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download lang="fr">
        <sbb-download-info non-accessible></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    info.lang = 'it';
    await waitForLitRender(download);
    expect(info.lang).to.equal('fr');
    expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessible');

    download.removeAttribute('lang');
    await waitForLitRender(download);
    expect(info.lang).to.equal('it');
    expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessibile');
  });

  it('uses the fallback language after the parent override is removed', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download lang="fr"><sbb-download-info non-accessible></sbb-download-info></sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessible');

    download.removeAttribute('lang');
    await waitForLitRender(download);
    expect(info.shadowRoot!.textContent!.trim()).to.equal('not accessible');
    expect(elementInternals.get(info)!.ariaLabel).to.equal('not accessible');
  });

  it('updates the language when moved between downloads or outside a download', async () => {
    const root = await fixture<HTMLDivElement>(html`
      <div>
        <sbb-download lang="fr"
          ><sbb-download-info non-accessible></sbb-download-info
        ></sbb-download>
        <sbb-download lang="de"></sbb-download>
      </div>
    `);
    const [first, second] = root.querySelectorAll('sbb-download');
    const info = first.querySelector('sbb-download-info')!;
    expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessible');

    second.append(info);
    await waitForLitRender(root);
    expect(info.shadowRoot!.textContent!.trim()).to.equal('nicht barrierefrei');
    root.append(info);
    await waitForLitRender(root);
    expect(info.shadowRoot!.textContent!.trim()).to.equal('not accessible');

    first.lang = 'it';
    await waitForLitRender(root);
    expect(info.shadowRoot!.textContent!.trim()).to.equal('not accessible');
  });

  it('restores its own language after leaving the download and ignores the former parent', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download lang="fr">
        <sbb-download-info lang="it" non-accessible></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    info.remove();
    expect(info.lang).to.equal('it');
    download.lang = 'de';
    await waitForLitRender(download);
    expect(info.lang).to.equal('it');

    document.body.append(info);
    await waitForLitRender(info);
    expect(info.lang).to.equal('it');
    expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessibile');
    info.remove();
  });

  it('tracks document language unless the parent specifies a language', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download><sbb-download-info non-accessible></sbb-download-info></sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    const originalLanguage = document.documentElement.getAttribute('lang');
    try {
      const changed = new Promise<void>((resolve) =>
        info.addEventListener('languagechange', () => resolve(), { once: true }),
      );
      document.documentElement.lang = 'it';
      await changed;
      await waitForLitRender(download);
      expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessibile');

      download.lang = 'fr';
      await waitForLitRender(download);
      expect(info.shadowRoot!.textContent!.trim()).to.equal('non accessible');
    } finally {
      if (originalLanguage === null) {
        document.documentElement.removeAttribute('lang');
      } else {
        document.documentElement.setAttribute('lang', originalLanguage);
      }
    }
  });

  it('renders all values in order separated by commas', async () => {
    element.type = 'PDF';
    element.size = '1234567';
    element.nonAccessible = true;
    element.changed = '2026-12-24';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal(
      'PDF, 1 MB, not accessible, 24.12.2026',
    );
  });

  it('renders nothing when no values are provided', async () => {
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('');
  });

  it('renders only the type without a trailing separator', async () => {
    element.type = 'PDF';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('PDF');
  });

  it('renders only the changed date', async () => {
    element.changed = '2026-12-24';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('24.12.2026');
  });

  it('joins size and changed when the type is omitted', async () => {
    element.size = '1234567';
    element.changed = '2026-12-24';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('1 MB, 24.12.2026');
  });

  it('renders the size as is when it contains non-numeric characters', async () => {
    element.size = '123 KB';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('123 KB');
  });

  it('formats a numeric size to the closest unit', async () => {
    element.size = '1234567';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('1 MB');
  });

  it('formats a zero byte size as 0 B', async () => {
    element.size = '0';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('0 B');
  });

  it('formats 1024 bytes as 1 KB', async () => {
    element.size = '1024';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('1 KB');
  });

  it('renders a decimal size as is', async () => {
    element.size = '1.5';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('1.5');
  });

  it('formats an ISO 8601 changed date', async () => {
    element.changed = '2026-12-24';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent).to.contain('24.12.2026');
  });

  it('renders an invalid changed date as is', async () => {
    element.changed = 'not-a-date';
    await waitForLitRender(element);
    expect(element.shadowRoot!.textContent!.trim()).to.be.equal('not-a-date');
  });

  it('falls back to the parent download extension as type', async () => {
    const download = await fixture(html`
      <sbb-download href="files/report.pdf">
        <sbb-download-info></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    await waitForLitRender(info);
    expect(info.shadowRoot!.textContent!.trim()).to.be.equal('PDF');
  });

  it('updates the type when moved to a download with a different extension', async () => {
    const root = await fixture(html`
      <div>
        <sbb-download id="pdf" href="files/report.pdf">
          <sbb-download-info></sbb-download-info>
        </sbb-download>
        <sbb-download id="zip" href="files/archive.zip"></sbb-download>
      </div>
    `);
    const info = root.querySelector<SbbDownloadInfoElement>('sbb-download-info')!;
    await waitForLitRender(info);
    expect(info.shadowRoot!.textContent!.trim()).to.be.equal('PDF');

    root.querySelector('#zip')!.appendChild(info);
    await waitForLitRender(info);
    expect(info.shadowRoot!.textContent!.trim()).to.be.equal('ZIP');
  });

  it('updates the type when the parent download href changes', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download href="files/report.pdf">
        <sbb-download-info></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector<SbbDownloadInfoElement>('sbb-download-info')!;
    await waitForLitRender(info);
    expect(info.shadowRoot!.textContent!.trim()).to.be.equal('PDF');

    download.href = 'files/archive.zip';
    await waitForLitRender(info);
    expect(info.shadowRoot!.textContent!.trim()).to.be.equal('ZIP');
  });

  it('strips the query string when deriving the type from the parent href', async () => {
    const download = await fixture(html`
      <sbb-download href="files/report.pdf?v=2" label="Report">
        <sbb-download-info></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    await waitForLitRender(info);
    expect(info.shadowRoot!.textContent!.trim()).to.be.equal('PDF');
  });

  it('hides the redundant type from assistive technology when parent has no label', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download href="files/report.pdf">
        <sbb-download-info></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    await waitForLitRender(info);
    expect(elementInternals.get(info)!.ariaLabel).not.to.contain('PDF');

    download.label = 'label';
    await waitForLitRender(info);
    expect(elementInternals.get(info)!.ariaLabel).to.contain('PDF');
  });

  it('does not hide the type when the parent has an explicit label', async () => {
    const download = await fixture<SbbDownloadElement>(html`
      <sbb-download href="files/report.pdf" label="Annual report">
        <sbb-download-info></sbb-download-info>
      </sbb-download>
    `);
    const info = download.querySelector('sbb-download-info')!;
    await waitForLitRender(info);
    expect(elementInternals.get(info)!.ariaLabel).to.contain('PDF');
  });
});
