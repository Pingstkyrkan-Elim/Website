import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import UngdomarStories, { INSTAGRAM_URL, STORIES } from './UngdomarStories';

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

const render = (el: React.ReactElement) => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => root.render(el));
};

const caption = () =>
  container.querySelector('[aria-live="polite"] strong')?.textContent;

const click = (label: string) => {
  const btn = container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  );
  expect(btn).not.toBeNull();
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => btn!.click());
};

test('follow button opens @ungaelim on Instagram in a new tab', () => {
  render(<UngdomarStories />);
  const link = container.querySelector('a')!;
  expect(link.getAttribute('href')).toBe(INSTAGRAM_URL);
  expect(INSTAGRAM_URL).toBe('https://www.instagram.com/ungaelim/');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(link.getAttribute('rel')).toContain('noopener');
  expect(link.textContent).toContain('@ungaelim');
});

test('tapping right and left moves between stories, wrapping around', () => {
  render(<UngdomarStories />);
  expect(caption()).toBe(STORIES[0].title);

  click('Nästa story');
  expect(caption()).toBe(STORIES[1].title);

  click('Föregående story');
  click('Föregående story');
  expect(caption()).toBe(STORIES[STORIES.length - 1].title);
});

test('the side cards jump to that story', () => {
  render(<UngdomarStories />);
  click(`Visa story: ${STORIES[2].title}`);
  expect(caption()).toBe(STORIES[2].title);
});

test('only the current story photo has alt text', () => {
  render(<UngdomarStories />);
  const withAlt = Array.from(container.querySelectorAll('img')).filter(img =>
    img.getAttribute('alt')
  );
  expect(withAlt).toHaveLength(1);
  expect(withAlt[0].getAttribute('src')).toBe(STORIES[0].image);
});

test('renders nothing without stories', () => {
  render(<UngdomarStories stories={[]} />);
  expect(container.innerHTML).toBe('');
});
