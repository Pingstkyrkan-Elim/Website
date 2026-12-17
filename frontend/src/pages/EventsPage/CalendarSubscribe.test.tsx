import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import CalendarSubscribe, { calendarFeedUrls } from './CalendarSubscribe';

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

test('builds subscription links from a relative API base', () => {
  const urls = calendarFeedUrls('/api/v1', 'https://elim.se');
  expect(urls.https).toBe('https://elim.se/api/v1/events/calendar.ics');
  expect(urls.webcal).toBe('webcal://elim.se/api/v1/events/calendar.ics');
  expect(urls.google).toBe(
    'https://calendar.google.com/calendar/render?cid=' +
      encodeURIComponent('webcal://elim.se/api/v1/events/calendar.ics')
  );
  expect(urls.outlook).toContain(
    encodeURIComponent('https://elim.se/api/v1/events/calendar.ics')
  );
});

test('builds subscription links from an absolute API base', () => {
  const urls = calendarFeedUrls('https://api.elim.se/api/v1/', 'https://x');
  expect(urls.https).toBe('https://api.elim.se/api/v1/events/calendar.ics');
});

test('opens a dialog with Apple, Google and Outlook options and closes on Escape', () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => root.render(<CalendarSubscribe apiBase='/api/v1' />));
  expect(document.querySelector('[role="dialog"]')).toBeNull();

  act(() => container.querySelector('button')!.click());
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog).not.toBeNull();
  const hrefs = Array.from(dialog.querySelectorAll('a')).map(a =>
    a.getAttribute('href')
  );
  expect(hrefs[0]).toMatch(/^webcal:\/\/.*\/api\/v1\/events\/calendar\.ics$/);
  expect(hrefs[1]).toMatch(/^https:\/\/calendar\.google\.com/);
  expect(hrefs[2]).toMatch(/^https:\/\/outlook\.live\.com/);

  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  });
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});
