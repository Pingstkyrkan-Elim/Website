import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import type { PreTeensContent } from '../../services/api';

// ── Date helpers (always Swedish time) ────────────────────────────────────────

const TZ = 'Europe/Stockholm';

const fmt = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, ...options }).format(date);

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const eventDateParts = (iso: string) => {
  const date = new Date(iso);
  return {
    day: fmt(date, { day: 'numeric' }),
    month: fmt(date, { month: 'short' }).replace('.', ''),
    weekday: capitalize(fmt(date, { weekday: 'long' })),
    time: fmt(date, { hour: '2-digit', minute: '2-digit' }),
  };
};

/** "Idag", "Imorgon", "Om 5 dagar", "Om 3 veckor" */
export const relativeDays = (iso: string, now: Date = new Date()): string => {
  const dayKey = (d: Date) =>
    fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' });
  const days = Math.round(
    (Date.parse(dayKey(new Date(iso))) - Date.parse(dayKey(now))) / 86400000
  );
  if (days <= 0) return 'Idag';
  if (days === 1) return 'Imorgon';
  if (days < 14) return `Om ${days} dagar`;
  return `Om ${Math.round(days / 7)} veckor`;
};

// ── Icons ─────────────────────────────────────────────────────────────────────

const ClockIcon = () => (
  <svg
    width='15'
    height='15'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <circle cx='12' cy='12' r='10' />
    <path d='M12 6v6l4 2' />
  </svg>
);

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  events: PreTeensContent[];
  light: boolean;
  resolvePhoto: (raw: string | null | undefined) => string | null;
}

const PreTeensEvents: React.FC<Props> = ({ events, light, resolvePhoto }) => {
  if (events.length === 0) return null;

  return (
    <Section id='evenemang' aria-labelledby='pt-events-title'>
      <Label $light={light}>På gång</Label>
      <Title id='pt-events-title' $light={light}>
        Kommande evenemang
      </Title>

      <Grid>
        {events.map((ev, idx) => {
          const { day, month, weekday, time } = eventDateParts(
            ev.event_datetime
          );
          const photo = resolvePhoto(ev.photo);
          const next = idx === 0;
          return (
            <Card key={ev.id} $light={light} $next={next} $idx={idx}>
              <Media $light={light}>
                {photo ? (
                  <img src={photo} alt='' loading='lazy' />
                ) : (
                  <Placeholder $light={light} aria-hidden='true'>
                    {ev.event_name.charAt(0)}
                  </Placeholder>
                )}
                <DateBadge>
                  <strong>{day}</strong>
                  <span>{month}</span>
                </DateBadge>
                {next && <NextBadge>Nästa</NextBadge>}
              </Media>
              <Body>
                <Relative $light={light}>
                  {relativeDays(ev.event_datetime)}
                </Relative>
                <Name $light={light}>{ev.event_name}</Name>
                <Meta $light={light}>
                  <ClockIcon />
                  <time dateTime={ev.event_datetime}>
                    {weekday} {day} {month} · kl {time}
                  </time>
                </Meta>
              </Body>
            </Card>
          );
        })}
      </Grid>
    </Section>
  );
};

export default PreTeensEvents;

// ── Styles ────────────────────────────────────────────────────────────────────

const CYAN = '#00f0ff';
const PINK = '#ec5cf6';
const VIOLET = '#7c3aed';

const reveal = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 240, 255, 0.55); }
  50%      { box-shadow: 0 0 0 8px rgba(0, 240, 255, 0); }
`;

const Section = styled.section`
  padding: 4rem 2rem 2rem;
  max-width: 1200px;
  width: 90%;
  margin: 0 auto;

  @media (max-width: 768px) {
    width: 100%;
    padding: 3rem 1.25rem 1.5rem;
  }
`;

const Label = styled.div<{ $light: boolean }>`
  font-family: 'Syne', 'Inter', sans-serif;
  font-size: 0.98rem;
  font-weight: 800;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: ${({ $light }) => ($light ? '#f31cdd' : PINK)};
  display: flex;
  align-items: center;
  gap: 0.6rem;

  &::before {
    content: '';
    width: 20px;
    height: 2px;
    border-radius: 2px;
    background: ${({ $light }) =>
      $light
        ? 'linear-gradient(to right, #d009bc, #5b3cf6)'
        : 'linear-gradient(to right, #ec5cf6, #06b8c5)'};
  }
`;

const Title = styled.h2<{ $light: boolean }>`
  font-family: 'Syne', 'Inter', sans-serif;
  font-size: clamp(1.9rem, 4vw, 2.8rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0.4rem 0 2rem;
  color: ${({ $light }) => ($light ? '#3b0080' : '#fff')};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.4rem;
`;

const Card = styled.article<{ $light: boolean; $next: boolean; $idx: number }>`
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  overflow: hidden;
  background: ${({ $light }) =>
    $light
      ? 'linear-gradient(160deg, #fbeaff 0%, #e2ebff 100%)'
      : 'linear-gradient(160deg, #1d0638 0%, #0a1240 60%, #032a3c 100%)'};
  border: 1px solid
    ${({ $light, $next }) =>
      $next
        ? 'rgba(0, 240, 255, 0.55)'
        : $light
          ? 'rgba(124, 58, 237, 0.2)'
          : 'rgba(180, 80, 255, 0.22)'};
  box-shadow: ${({ $light, $next }) =>
    $next
      ? '0 10px 40px rgba(0, 240, 255, 0.18), 0 0 0 1px rgba(0, 240, 255, 0.15)'
      : $light
        ? '0 8px 28px rgba(124, 58, 237, 0.12)'
        : '0 8px 32px rgba(0, 0, 0, 0.45)'};
  animation: ${reveal} 0.6s cubic-bezier(0.22, 1, 0.36, 1)
    ${({ $idx }) => Math.min($idx, 6) * 0.08}s both;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: ${CYAN};
    box-shadow:
      0 16px 48px rgba(0, 0, 0, 0.35),
      0 0 40px rgba(0, 240, 255, 0.2);
  }

  &:hover img {
    transform: scale(1.06);
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
    &:hover {
      transform: none;
    }
  }
`;

const Media = styled.div<{ $light: boolean }>`
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Soft fade into the card body */
  &::after {
    content: '';
    position: absolute;
    inset: auto 0 0 0;
    height: 45%;
    pointer-events: none;
    background: ${({ $light }) =>
      $light
        ? 'linear-gradient(to top, rgba(251,234,255,0.55), transparent)'
        : 'linear-gradient(to top, rgba(13,8,40,0.75), transparent)'};
  }
`;

const Placeholder = styled.div<{ $light: boolean }>`
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-family: 'Syne', 'Inter', sans-serif;
  font-size: 5rem;
  font-weight: 800;
  color: transparent;
  -webkit-text-stroke: 2px
    ${({ $light }) => ($light ? 'rgba(91,60,246,0.45)' : 'rgba(0,240,255,0.6)')};
  background:
    radial-gradient(circle at 25% 20%, ${PINK}55, transparent 55%),
    radial-gradient(circle at 80% 85%, ${CYAN}40, transparent 50%),
    ${({ $light }) =>
      $light
        ? 'linear-gradient(135deg, #f3d4ff, #cfe0ff)'
        : `linear-gradient(135deg, #2e0854, ${VIOLET}66 60%, #003850)`};
`;

const glass = css`
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  background: rgba(10, 6, 30, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.18);
`;

const DateBadge = styled.div`
  ${glass};
  position: absolute;
  top: 0.9rem;
  left: 0.9rem;
  z-index: 1;
  min-width: 56px;
  padding: 0.45rem 0.6rem 0.5rem;
  border-radius: 14px;
  text-align: center;
  color: #fff;
  line-height: 1;

  strong {
    display: block;
    font-family: 'Syne', 'Inter', sans-serif;
    font-size: 1.6rem;
    font-weight: 800;
  }

  span {
    display: block;
    margin-top: 0.2rem;
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: ${CYAN};
  }
`;

const NextBadge = styled.span`
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  z-index: 1;
  padding: 0.35rem 0.8rem;
  border-radius: 100px;
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #04121a;
  background: ${CYAN};
  animation: ${pulse} 2.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Body = styled.div`
  padding: 1.1rem 1.3rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const Relative = styled.span<{ $light: boolean }>`
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ $light }) => ($light ? '#c0129f' : PINK)};
`;

const Name = styled.h3<{ $light: boolean }>`
  margin: 0;
  font-family: 'Syne', 'Inter', sans-serif;
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: ${({ $light }) => ($light ? '#3b0080' : CYAN)};
  text-shadow: ${({ $light }) =>
    $light ? 'none' : '0 0 18px rgba(0, 240, 255, 0.45)'};
  overflow-wrap: anywhere;
`;

const Meta = styled.p<{ $light: boolean }>`
  margin: 0.2rem 0 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 0.9rem;
  font-weight: 500;
  color: ${({ $light }) =>
    $light ? 'rgba(40, 10, 80, 0.75)' : 'rgba(255, 255, 255, 0.75)'};

  svg {
    flex-shrink: 0;
    color: ${({ $light }) => ($light ? VIOLET : CYAN)};
  }
`;
