import React, { act, useState } from 'react';
import { createRoot, Root } from 'react-dom/client';
import BibelstudierSpotlight from './BibelstudierSpotlight';
import NeonLightSection, { NEON_TITLE, neonColor } from './NeonLightSection';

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
  jest.useRealTimers();
});

const render = (ui: React.ReactElement) => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => root.render(ui));
};

describe('BibelstudierSpotlight', () => {
  it('shows Wednesdays at 18:00 and the next date', () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 11, 14, 10, 0));
    render(<BibelstudierSpotlight />);
    const text = container.textContent ?? '';
    expect(text).toContain('Bibelstudier');
    expect(text).toContain('Onsdagar');
    expect(text).toContain('18:00');
    expect(text).toContain('16 december');
    expect(text).toContain('om 2 d 8 h');
    expect(container.querySelector('#bibelstudier')).not.toBeNull();
  });
});

describe('NeonLightSection', () => {
  const Harness = () => {
    const [lit, setLit] = useState(false);
    return <NeonLightSection lit={lit} onToggle={() => setLit(v => !v)} />;
  };

  it('toggles the light on and off', () => {
    render(<Harness />);
    const button = container.querySelector('button')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('Tänd ljuset!');

    act(() => button.click());
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('Släck ljuset');
    expect(container.textContent).toContain('Låt ditt ljus lysa!');

    act(() => button.click());
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('keeps the verse readable for screen readers', () => {
    render(<Harness />);
    expect(container.querySelector('h2')!.getAttribute('aria-label')).toBe(
      NEON_TITLE
    );
  });

  it('spreads the neon colours from purple to lime', () => {
    expect(neonColor(0, 16)).toBe('#8b5cf6');
    expect(neonColor(15, 16)).toBe('#84cc16');
  });
});
