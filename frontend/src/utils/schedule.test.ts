import { countdownParts, formatUntil, nextWeekly } from './schedule';

const WED = 3;
const FRI = 5;

describe('nextWeekly', () => {
  it('finds the coming Wednesday 18:00 from a Monday', () => {
    const next = nextWeekly(new Date(2026, 11, 14, 10, 0), WED, 18);
    expect(next).toEqual(new Date(2026, 11, 16, 18, 0));
  });

  it('returns today when the meeting has not started yet', () => {
    const next = nextWeekly(new Date(2026, 11, 16, 17, 59), WED, 18);
    expect(next).toEqual(new Date(2026, 11, 16, 18, 0));
  });

  it('jumps a week once the meeting has started', () => {
    const next = nextWeekly(new Date(2026, 11, 16, 18, 0), WED, 18);
    expect(next).toEqual(new Date(2026, 11, 23, 18, 0));
  });

  it('crosses month and year boundaries', () => {
    const next = nextWeekly(new Date(2026, 11, 31, 20, 0), FRI, 19);
    expect(next).toEqual(new Date(2027, 0, 1, 19, 0));
  });
});

describe('countdownParts', () => {
  it('splits milliseconds into days, hours, minutes and seconds', () => {
    const ms = ((2 * 24 + 3) * 60 * 60 + 4 * 60 + 5) * 1000;
    expect(countdownParts(ms)).toEqual({ d: 2, h: 3, m: 4, s: 5 });
  });

  it('never goes negative', () => {
    expect(countdownParts(-5000)).toEqual({ d: 0, h: 0, m: 0, s: 0 });
  });
});

describe('formatUntil', () => {
  const H = 3600000;
  it.each([
    [2 * 24 * H + 4 * H, 'om 2 d 4 h'],
    [3 * H + 15 * 60000, 'om 3 h 15 min'],
    [12 * 60000, 'om 12 min'],
    [20000, 'om 1 min'],
  ])('%p ms -> %p', (ms, text) => {
    expect(formatUntil(ms as number)).toBe(text);
  });
});
