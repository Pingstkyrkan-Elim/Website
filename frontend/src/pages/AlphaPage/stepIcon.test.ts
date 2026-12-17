import { IconFilm, IconMessages, IconUtensils } from '../../components/Icons';
import { stepIcon } from './AlphaPage';

describe('stepIcon', () => {
  it.each([
    ['Mat', 2, IconUtensils],
    ['  FILM ', 0, IconFilm],
    ['Samtal', 0, IconMessages],
  ])('matches the title %p regardless of position', (title, i, expected) => {
    expect(stepIcon(title as string, i as number)).toBe(expected);
  });

  it.each([
    [0, IconUtensils],
    [1, IconFilm],
    [2, IconMessages],
    [3, IconUtensils],
  ])('falls back to position %p for unknown titles', (i, expected) => {
    expect(stepIcon('Något annat', i as number)).toBe(expected);
  });
});
