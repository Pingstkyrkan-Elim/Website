import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MemberPhoto } from './AboutPage';
import { TeamMember } from '../../types';

const member = (overrides: Partial<TeamMember> = {}): TeamMember =>
  ({
    id: 1,
    name: 'Tilda Persson',
    section: 'ungdom',
    photo: 'http://localhost:8000/media/team/tilda.jpg',
    ...overrides,
  }) as TeamMember;

let container: HTMLDivElement;
let root: Root;

const renderPhoto = (m: TeamMember) =>
  // root.render is react-dom, not Testing Library: act() is required here
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => {
    root.render(<MemberPhoto member={m} />);
  });

const img = () => container.querySelector('img');

const failImage = () =>
  act(() => {
    img()!.dispatchEvent(new Event('error'));
  });

beforeAll(() => {
  // Silence "not wrapped in act" warnings outside React's test environment
  (
    globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

test('AboutPage module loads', () => {
  const mod = require('./AboutPage');
  expect(mod).toBeDefined();
});

describe('MemberPhoto', () => {
  test('shows the uploaded photo', () => {
    renderPhoto(member());
    expect(img()?.getAttribute('src')).toBe(
      'http://localhost:8000/media/team/tilda.jpg'
    );
    expect(img()?.getAttribute('alt')).toBe('Tilda Persson');
  });

  test('falls back to the bundled image when the photo fails', () => {
    renderPhoto(member());
    failImage();
    expect(img()?.getAttribute('src')).toBe('/images/team-tilda-3.jpg');
  });

  test('renders nothing when every image fails', () => {
    renderPhoto(member());
    failImage();
    failImage();
    expect(img()).toBeNull();
  });

  test('resolves relative media paths', () => {
    renderPhoto(member({ photo: 'team/tilda.jpg' }));
    expect(img()?.getAttribute('src')).toBe('/media/team/tilda.jpg');
  });
});
