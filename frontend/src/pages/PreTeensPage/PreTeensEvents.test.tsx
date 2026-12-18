import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import PreTeensEvents, { eventDateParts, relativeDays } from './PreTeensEvents';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const ev = (
  id: number,
  name: string,
  iso: string,
  photo: string | null = null
) => ({
  id,
  event_name: name,
  event_datetime: iso,
  photo,
  updated_at: iso,
});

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

const renderEvents = (events: ReturnType<typeof ev>[]) => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() =>
    root.render(
      <PreTeensEvents
        events={events}
        light={false}
        resolvePhoto={p => p ?? null}
      />
    )
  );
};

test('formats dates in Swedish time', () => {
  // 16:30 UTC in January = 17:30 in Sweden
  expect(eventDateParts('2027-01-15T16:30:00Z')).toEqual({
    day: '15',
    month: 'jan',
    weekday: 'Fredag',
    time: '17:30',
  });
});

test('relative day labels', () => {
  const now = new Date('2027-01-10T10:00:00Z');
  expect(relativeDays('2027-01-10T18:00:00Z', now)).toBe('Idag');
  expect(relativeDays('2027-01-11T18:00:00Z', now)).toBe('Imorgon');
  expect(relativeDays('2027-01-15T18:00:00Z', now)).toBe('Om 5 dagar');
  expect(relativeDays('2027-02-14T18:00:00Z', now)).toBe('Om 5 veckor');
});

test('shows every upcoming event and marks the first as next', () => {
  renderEvents([
    ev(1, 'Pizzakväll', '2027-01-15T16:30:00Z'),
    ev(2, 'Sleep Over', '2027-02-20T17:00:00Z', 'http://x/media/a.jpg'),
  ]);
  const cards = container.querySelectorAll('article');
  expect(cards).toHaveLength(2);
  expect(cards[0].textContent).toContain('Pizzakväll');
  expect(cards[0].textContent).toContain('Nästa');
  expect(cards[1].textContent).toContain('Sleep Over');
  expect(cards[1].textContent).not.toContain('Nästa');
  expect(cards[1].querySelector('img')?.getAttribute('src')).toBe(
    'http://x/media/a.jpg'
  );
  expect(container.textContent).toContain('Kommande evenemang');
});

test('renders nothing when there are no upcoming events', () => {
  renderEvents([]);
  expect(container.innerHTML).toBe('');
});
