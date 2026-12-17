import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from 'react-query';
import { MemoryRouter } from 'react-router-dom';
import UngdomarPage from './UngdomarPage';

jest.mock('../../services/api', () => ({
  getUngdomarNews: () => Promise.resolve([]),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (window as any).IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

const renderPage = () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <UngdomarPage />
        </MemoryRouter>
      </QueryClientProvider>
    )
  );
};

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const sectionOrder = () => {
  const html = container.innerHTML;
  return {
    about: html.indexOf('Vilka är vi'),
    bibel: html.indexOf('id="bibelstudier"'),
    news: html.indexOf('id="activities"'),
    light: html.indexOf('id="varldens-ljus"'),
    join: html.indexOf('Är du redo att hänga?'),
  };
};

it('places Bibelstudier after "Vilka är vi" and the light right before the invitation', () => {
  renderPage();
  const o = sectionOrder();
  expect(o.about).toBeGreaterThan(-1);
  expect(o.bibel).toBeGreaterThan(o.about);
  expect(o.news).toBeGreaterThan(o.bibel);
  expect(o.light).toBeGreaterThan(o.news);
  expect(o.join).toBeGreaterThan(o.light);
});

it('reveals the invitation only while the light is on', () => {
  renderPage();
  const join = () =>
    Array.from(container.querySelectorAll('[aria-hidden]')).find(el =>
      el.textContent?.includes('Är du redo att hänga?')
    )!;
  const button = container.querySelector<HTMLButtonElement>(
    'button[aria-pressed]'
  )!;

  expect(join().getAttribute('aria-hidden')).toBe('true');

  act(() => button.click());
  expect(join().getAttribute('aria-hidden')).toBe('false');

  act(() => button.click());
  expect(join().getAttribute('aria-hidden')).toBe('true');
});
