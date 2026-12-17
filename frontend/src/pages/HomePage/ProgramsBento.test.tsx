import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import ProgramsBento from './ProgramsBento';
import { PROGRAMS, programStatus } from './programs';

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

const renderBento = () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() =>
    root.render(
      <MemoryRouter>
        <ProgramsBento />
      </MemoryRouter>
    )
  );
};

const hrefOf = (title: string) =>
  Array.from(container.querySelectorAll('a'))
    .find(a => a.querySelector('h3')?.textContent === title)
    ?.getAttribute('href');

test('each program links where the church wants it to', () => {
  renderBento();
  expect(hrefOf('Alpha')).toBe('/programs/alpha-kurs');
  expect(hrefOf('Pre-Teens')).toBe('/programs/pre-teens');
  expect(hrefOf('Ungdomsträffar')).toBe('/programs/ungdomstraffar');
  expect(hrefOf('Bibelstudie')).toBe('/programs/ungdomstraffar#bibelstudier');
  expect(hrefOf('Kraftkällan')).toBe('/events');
  expect(hrefOf('Café Oasen')).toBe('/events');
});

test('all six programs are shown with their day and time', () => {
  renderBento();
  expect(container.querySelectorAll('a')).toHaveLength(6);
  expect(container.textContent).toContain('Tis 19:00');
  expect(container.textContent).toContain('Ons 18:00');
  expect(container.textContent).not.toContain('19:30');
});

test('photo programs use optimised images', () => {
  for (const p of PROGRAMS.filter(p => p.image)) {
    expect(p.image).toMatch(/\.webp$/);
  }
});

// Local time, as visitors see it. 2027-01-05 is a Tuesday.
test('marks the next program', () => {
  expect(programStatus(new Date(2027, 0, 5, 10, 0))).toEqual({
    id: 'kraftkallan',
    kind: 'next',
  });
  // Wednesday 16:30, after Café Oasen (14–16) → Bibelstudie 18:00
  expect(programStatus(new Date(2027, 0, 6, 16, 30))).toEqual({
    id: 'bibelstudie',
    kind: 'next',
  });
  // Saturday → Tuesday's Kraftkällan
  expect(programStatus(new Date(2027, 0, 9, 12, 0))?.id).toBe('kraftkallan');
});

test('marks a program that is happening now', () => {
  expect(programStatus(new Date(2027, 0, 7, 18, 0))).toEqual({
    id: 'pre-teens',
    kind: 'live',
  });
  expect(programStatus(new Date(2027, 0, 6, 14, 30))).toEqual({
    id: 'cafe-oasen',
    kind: 'live',
  });
  // Thursday 19:05: Pre-Teens (17:30–19:00) is over
  expect(programStatus(new Date(2027, 0, 7, 19, 5))).toEqual({
    id: 'ungdomstraffar',
    kind: 'next',
  });
});
