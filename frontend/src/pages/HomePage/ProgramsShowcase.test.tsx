import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import ProgramsShowcase from './ProgramsShowcase';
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

const renderShowcase = () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() =>
    root.render(
      <MemoryRouter>
        <ProgramsShowcase />
      </MemoryRouter>
    )
  );
};

const rowOf = (title: string) =>
  Array.from(container.querySelectorAll<HTMLAnchorElement>('li a')).find(
    a => a.querySelector('h3')?.textContent === title
  );

test('each program links where the church wants it to', () => {
  renderShowcase();
  expect(rowOf('Alpha')?.getAttribute('href')).toBe('/programs/alpha-kurs');
  expect(rowOf('Pre-Teens')?.getAttribute('href')).toBe('/programs/pre-teens');
  expect(rowOf('Ungdomsträffar')?.getAttribute('href')).toBe(
    '/programs/ungdomstraffar'
  );
  expect(rowOf('Bibelstudie')?.getAttribute('href')).toBe(
    '/programs/ungdomstraffar#bibelstudier'
  );
  expect(rowOf('Kraftkällan')?.getAttribute('href')).toBe('/events');
  expect(rowOf('Café Oasen')?.getAttribute('href')).toBe('/events');
});

test('all six programs are listed with their day and time', () => {
  renderShowcase();
  expect(container.querySelectorAll('li a')).toHaveLength(6);
  expect(container.textContent).toContain('Tis 19:00');
  expect(container.textContent).toContain('Ons 18:00');
  expect(container.textContent).not.toContain('19:30');
});

test('the big photo and its link follow the focused program', () => {
  renderShowcase();
  const alpha = rowOf('Alpha')!;
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => alpha.focus());

  const caption = container.querySelector('[data-testid="program-caption"]');
  expect(caption?.textContent).toBe(PROGRAMS.find(p => p.id === 'alpha')!.text);
  const stage = caption!.closest('a')!;
  expect(stage.getAttribute('href')).toBe('/programs/alpha-kurs');
  expect(stage.getAttribute('aria-hidden')).toBe('true');
});

test('photo programs use optimised images', () => {
  for (const p of PROGRAMS.filter(p => p.image)) {
    expect(p.image).toMatch(/\.webp$/);
  }
  expect(PROGRAMS.find(p => p.id === 'cafe-oasen')?.image).toBeTruthy();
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
