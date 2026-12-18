import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from 'react-query';
import { MemoryRouter } from 'react-router-dom';
import Footer, { mapsUrl, telHref } from './Footer';

jest.mock('../../services/api', () => ({
  getChurchInfo: () => new Promise(() => {}), // never resolves: use fallbacks
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const renderFooter = (path = '/') => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>
          <Footer />
        </MemoryRouter>
      </QueryClientProvider>
    )
  );
};

const link = (text: string) =>
  Array.from(container.querySelectorAll('a')).find(a =>
    a.textContent?.includes(text)
  )!;

test('helpers build map and phone links', () => {
  expect(mapsUrl('Elim, Trelleborg')).toBe(
    'https://www.google.com/maps/search/?api=1&query=Elim%2C%20Trelleborg'
  );
  expect(telHref('0761-68 64 34')).toBe('tel:0761686434');
});

test('uses the new church photo, not the old homepage image', () => {
  const styles = require('fs').readFileSync(
    require('path').join(__dirname, 'Footer.styles.ts'),
    'utf8'
  );
  expect(styles).toContain('/images/home-hero.webp');
  expect(styles).not.toContain('HomePage.png');
});

test('contact details are actionable links', () => {
  renderFooter();
  expect(link('0761-68 64 34').getAttribute('href')).toBe('tel:0761686434');
  expect(link('pingstkyrkan.trelleborg@gmail.com').getAttribute('href')).toBe(
    'mailto:pingstkyrkan.trelleborg@gmail.com'
  );
  expect(link('Engelbrektsgatan 68').getAttribute('href')).toContain(
    'google.com/maps'
  );
  expect(link('Hitta hit').getAttribute('target')).toBe('_blank');
  expect(link('Kontakta oss').getAttribute('href')).toBe('/contact');
  expect(container.textContent).toContain('Varje söndag kl 11:00');
});

test('copies the Swish number without spaces', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { clipboard: { writeText } });
  renderFooter();

  const button = container.querySelector<HTMLButtonElement>(
    'button[aria-label="Kopiera Swish-nummer"]'
  )!;
  expect(button.textContent).toContain('Kopiera');

  await act(async () => button.click());
  expect(writeText).toHaveBeenCalledWith('1234944211');
  expect(button.textContent).toContain('Kopierat');
});

test('falls back to execCommand when the Clipboard API is blocked', async () => {
  Object.assign(navigator, {
    clipboard: {
      writeText: jest.fn().mockRejectedValue(new Error('NotAllowedError')),
    },
  });
  const execCommand = jest.fn().mockReturnValue(true);
  Object.assign(document, { execCommand });
  renderFooter();

  const button = container.querySelector<HTMLButtonElement>(
    'button[aria-label="Kopiera Bankgiro-nummer"]'
  )!;
  await act(async () => button.click());
  expect(execCommand).toHaveBeenCalledWith('copy');
  expect(button.textContent).toContain('Kopierat');
});

test.each([
  ['/', true],
  ['/contact', true],
  ['/contact/', true],
  ['/about', false],
  ['/programs/alpha-kurs', false],
])('welcome band on %s shown: %s', (path, shown) => {
  renderFooter(path);
  expect(container.textContent?.includes('Fira gudstjänst')).toBe(shown);
  // The rest of the footer is always there.
  expect(container.textContent).toContain('Ge en gåva');
  expect(container.textContent).toContain('Till toppen');
});

test('Facebook icon links to the church page in a new tab', () => {
  renderFooter();
  const fb = container.querySelector<HTMLAnchorElement>(
    'a[aria-label^="Pingstkyrkan Elim på Facebook"]'
  )!;
  expect(fb.getAttribute('href')).toBe(
    'https://www.facebook.com/pingstkyrkanelimtrelleborg'
  );
  expect(fb.getAttribute('target')).toBe('_blank');
  expect(fb.getAttribute('rel')).toBe('noopener noreferrer');
});

test.each(['/programs/pre-teens', '/programs/ungdomstraffar/'])(
  'no footer on %s',
  path => {
    renderFooter(path);
    expect(container.querySelector('footer')).toBeNull();
    expect(container.textContent).toBe('');
  }
);

test('footer still shows on other program pages', () => {
  renderFooter('/programs/alpha-kurs');
  expect(container.textContent).toContain('Swish');
});
