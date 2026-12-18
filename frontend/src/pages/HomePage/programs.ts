import { nextWeekly } from '../../utils/schedule';

export interface WeeklySlot {
  /** 0 = Sunday … 6 = Saturday (JS Date.getDay) */
  weekday: number;
  hour: number;
  minute: number;
  durationMinutes: number;
}

export interface Program {
  id: string;
  title: string;
  /** Short label on the card chip, e.g. "Tis 19:00" */
  when: string;
  /** Full schedule text for screen readers, e.g. "Tisdagar kl 19:00" */
  whenLong: string;
  text: string;
  to: string;
  linkLabel: string;
  image?: string;
  /**
   * Show the whole image in the large panel instead of cropping it (for
   * posters with text), on this background colour.
   */
  poster?: { background: string };
  /** Shown instead of a photo when there is none */
  icon?: 'book';
  tag?: string;
  slot?: WeeklySlot;
}

// Weekly programs in weekday order (Tue → Fri); the Alpha course has no fixed day, so it comes last.
export const PROGRAMS: Program[] = [
  {
    id: 'kraftkallan',
    title: 'Kraftkällan',
    when: 'Tis 19:00',
    whenLong: 'Tisdagar kl 19:00',
    text: 'Församlingsbön – vi tror att Gud hör och svarar.',
    to: '/events',
    linkLabel: 'Se Kraftkällan i kalendern',
    image: '/images/program-kraftkallan.webp',
    slot: { weekday: 2, hour: 19, minute: 0, durationMinutes: 90 },
  },
  {
    id: 'cafe-oasen',
    title: 'Café Oasen',
    when: 'Ons 14:00',
    whenLong: 'Onsdagar kl 14:00',
    text: 'En mötesplats för alla generationer.',
    to: '/events',
    linkLabel: 'Se Café Oasen i kalendern',
    image: '/images/program-cafe-oasen.webp',
    poster: { background: '#262626' },
    slot: { weekday: 3, hour: 14, minute: 0, durationMinutes: 120 },
  },
  {
    id: 'bibelstudie',
    title: 'Bibelstudie',
    when: 'Ons 18:00',
    whenLong: 'Onsdagar kl 18:00',
    text: 'Vi studerar Bibeln tillsammans.',
    to: '/programs/ungdomstraffar#bibelstudier',
    linkLabel: 'Till Bibelstudier',
    image: '/images/program-bibelstudie.webp',
    slot: { weekday: 3, hour: 18, minute: 0, durationMinutes: 60 },
  },
  {
    id: 'pre-teens',
    title: 'Pre-Teens',
    when: 'Tor 17:30',
    whenLong: 'Torsdagar kl 17:30–19:00',
    text: 'Lek, gemenskap och pyssel för 10–13 år.',
    to: '/programs/pre-teens',
    linkLabel: 'Till Pre-Teens',
    image: '/images/program-preteens.webp',
    tag: '10–13 år',
    slot: { weekday: 4, hour: 17, minute: 30, durationMinutes: 90 },
  },
  {
    id: 'ungdomstraffar',
    title: 'Ungdomsträffar',
    when: 'Fre 19:00',
    whenLong: 'Fredagar kl 19:00',
    text: 'Möte, gemenskap och aktiviteter för dig mellan 13 och 25 år. Häng på!',
    to: '/programs/ungdomstraffar',
    linkLabel: 'Till Ungdomsträffar',
    image: '/images/program-ungdomar.webp',
    tag: '13–25 år',
    slot: { weekday: 5, hour: 19, minute: 0, durationMinutes: 150 },
  },
  {
    id: 'alpha',
    title: 'Alpha',
    when: 'Kurs · 13 veckor',
    whenLong: 'En kurs på cirka 13 veckor',
    text: 'Samtal kring livets stora frågor och vad kristen tro kan betyda för dig.',
    to: '/programs/alpha-kurs',
    linkLabel: 'Till Alpha',
    image: '/images/program-alpha.webp',
  },
];

export type ProgramStatus = { id: string; kind: 'live' | 'next' } | null;

/**
 * Which program is happening right now ("Pågår nu") or, if none, which
 * weekly program starts soonest ("Nästa").
 */
export function programStatus(
  now: Date,
  programs: Program[] = PROGRAMS
): ProgramStatus {
  let soonest: { id: string; at: number } | null = null;

  for (const p of programs) {
    if (!p.slot) continue;
    const { weekday, hour, minute, durationMinutes } = p.slot;

    // Started within the last `durationMinutes`?
    const lastStart = nextWeekly(now, weekday, hour, minute);
    lastStart.setDate(lastStart.getDate() - 7);
    const end = lastStart.getTime() + durationMinutes * 60000;
    if (lastStart.getTime() <= now.getTime() && now.getTime() < end) {
      return { id: p.id, kind: 'live' };
    }

    const next = nextWeekly(now, weekday, hour, minute).getTime();
    if (!soonest || next < soonest.at) soonest = { id: p.id, at: next };
  }
  return soonest ? { id: soonest.id, kind: 'next' } : null;
}
