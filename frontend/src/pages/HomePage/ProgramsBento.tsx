import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { ArrowUpRight, BookOpen, Coffee } from 'lucide-react';
import { PROGRAMS, Program, programStatus } from './programs';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Re-evaluated every minute so "Nästa" / "Pågår nu" stays correct. */
function useNow(intervalMs = 60000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function useRevealOnce<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, shown };
}

const ICONS = { coffee: Coffee, book: BookOpen };

// ── Component ─────────────────────────────────────────────────────────────────

const ProgramsBento: React.FC = () => {
  const now = useNow();
  const status = programStatus(now);
  const { ref, shown } = useRevealOnce<HTMLDivElement>();

  return (
    <Grid ref={ref} role='list'>
      {PROGRAMS.map((p, i) => (
        <ProgramCard
          key={p.id}
          program={p}
          index={i}
          shown={shown}
          badge={status?.id === p.id ? status.kind : null}
        />
      ))}
    </Grid>
  );
};

export default ProgramsBento;

interface CardProps {
  program: Program;
  index: number;
  shown: boolean;
  badge: 'live' | 'next' | null;
}

const ProgramCard: React.FC<CardProps> = ({ program, index, shown, badge }) => {
  const Icon = program.icon ? ICONS[program.icon] : null;
  const hasPhoto = Boolean(program.image);

  return (
    <Tile
      to={program.to}
      role='listitem'
      aria-label={`${program.title}, ${program.whenLong}. ${program.linkLabel}`}
      $area={program.id}
      $photo={hasPhoto}
      $shown={shown}
      $delay={index * 0.08}
      $highlight={badge !== null}
    >
      {hasPhoto ? (
        <>
          <Photo
            src={program.image}
            alt=''
            loading='lazy'
            decoding='async'
            style={{ objectPosition: program.focus ?? 'center' }}
          />
          <Shade aria-hidden='true' />
        </>
      ) : (
        <Glow aria-hidden='true' />
      )}

      <Top>
        <Chip>
          {program.when}
          {program.tag && <ChipExtra>· {program.tag}</ChipExtra>}
        </Chip>
        {badge && (
          <Badge $live={badge === 'live'}>
            {badge === 'live' ? 'Pågår nu' : 'Nästa'}
          </Badge>
        )}
      </Top>

      <Bottom>
        {Icon && (
          <IconRing aria-hidden='true'>
            <Icon size={24} strokeWidth={1.6} />
          </IconRing>
        )}
        <div>
          <Title>{program.title}</Title>
          <Text>{program.text}</Text>
        </div>
        <Arrow aria-hidden='true'>
          <ArrowUpRight size={18} />
        </Arrow>
      </Bottom>
    </Tile>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────

const GOLD = '#e0b866';
const GOLD_SOFT = 'rgba(224, 184, 102, 0.55)';
const CREAM = '#fff6e3';

const rise = keyframes`
  from { opacity: 0; transform: translateY(28px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

const Grid = styled.div`
  position: relative;
  z-index: 2;
  width: min(1180px, 100%);
  margin: 0 auto 2rem;
  display: grid;
  gap: 1.25rem;

  /* Soft dark veil so the church photo behind the section recedes */
  &::before {
    content: '';
    position: absolute;
    inset: -70px -90px;
    z-index: -1;
    pointer-events: none;
    background: radial-gradient(
      ellipse at center,
      rgba(12, 8, 3, 0.72) 0%,
      rgba(12, 8, 3, 0.5) 55%,
      rgba(12, 8, 3, 0) 78%
    );
    filter: blur(12px);
  }
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: 250px 230px 168px;
  grid-template-areas:
    'ungdomstraffar ungdomstraffar alpha alpha'
    'ungdomstraffar ungdomstraffar pre-teens kraftkallan'
    'cafe-oasen cafe-oasen bibelstudie bibelstudie';

  @media (max-width: 1023px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: 320px 230px 240px 170px;
    grid-template-areas:
      'ungdomstraffar ungdomstraffar'
      'alpha alpha'
      'pre-teens kraftkallan'
      'cafe-oasen bibelstudie';
  }

  @media (max-width: 640px) {
    gap: 0.85rem;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 300px 230px 230px 230px auto auto;
    grid-template-areas:
      'ungdomstraffar'
      'alpha'
      'pre-teens'
      'kraftkallan'
      'cafe-oasen'
      'bibelstudie';
  }
`;

interface TileProps {
  $area: string;
  $photo: boolean;
  $shown: boolean;
  $delay: number;
  $highlight: boolean;
}

const Tile = styled(Link)<TileProps>`
  grid-area: ${({ $area }) => $area};
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 150px;
  padding: 1.25rem;
  border-radius: 22px;
  color: ${CREAM};
  text-decoration: none;
  border: 1px solid
    ${({ $highlight }) =>
      $highlight ? GOLD_SOFT : 'rgba(255, 236, 200, 0.16)'};
  background: ${({ $photo }) =>
    $photo
      ? '#1a120a'
      : 'linear-gradient(150deg, rgba(38, 27, 16, 0.78), rgba(18, 12, 6, 0.86))'};
  backdrop-filter: blur(14px) saturate(1.1);
  -webkit-backdrop-filter: blur(14px) saturate(1.1);
  box-shadow:
    0 18px 50px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  opacity: 0;
  ${({ $shown, $delay }) =>
    $shown &&
    css`
      animation: ${rise} 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${$delay}s both;
    `}
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.35s ease,
    box-shadow 0.35s ease;

  &:hover,
  &:focus-visible {
    transform: translateY(-4px);
    border-color: ${GOLD_SOFT};
    box-shadow:
      0 26px 60px rgba(0, 0, 0, 0.45),
      0 0 0 1px rgba(224, 184, 102, 0.25),
      0 0 40px rgba(224, 184, 102, 0.12);
    outline: none;
  }

  &:focus-visible {
    box-shadow:
      0 0 0 3px rgba(224, 184, 102, 0.75),
      0 26px 60px rgba(0, 0, 0, 0.45);
  }

  @media (max-width: 640px) {
    padding: 1.1rem;
    border-radius: 18px;
  }

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    animation: none;
    transition: none;
    &:hover,
    &:focus-visible {
      transform: none;
    }
  }
`;

const Photo = styled.img`
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.02);
  /* One shared warm, muted grade so the photos stop competing */
  filter: grayscale(0.45) sepia(0.28) saturate(0.85) brightness(0.78)
    contrast(1.05);
  transition:
    transform 1.1s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.7s ease;

  ${Tile}:hover &,
  ${Tile}:focus-visible & {
    transform: scale(1.06);
    filter: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    ${Tile}:hover & {
      transform: scale(1.02);
    }
  }
`;

const Shade = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(
      180deg,
      rgba(14, 9, 4, 0.3) 0%,
      rgba(14, 9, 4, 0.05) 28%,
      rgba(14, 9, 4, 0.35) 55%,
      rgba(14, 9, 4, 0.92) 100%
    ),
    rgba(40, 26, 10, 0.18);
`;

const Glow = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(
      circle at 88% 12%,
      rgba(224, 184, 102, 0.22),
      transparent 45%
    ),
    radial-gradient(
      circle at 0% 100%,
      rgba(224, 184, 102, 0.1),
      transparent 50%
    );
  transition: opacity 0.4s ease;
  opacity: 0.8;

  ${Tile}:hover & {
    opacity: 1;
  }
`;

const Top = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

const glass = css`
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  background: rgba(20, 13, 5, 0.5);
  border: 1px solid rgba(255, 236, 200, 0.22);
`;

const Chip = styled.span`
  ${glass};
  display: inline-flex;
  align-items: center;
  padding: 0.32rem 0.7rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  white-space: nowrap;
  color: ${CREAM};
`;

const ChipExtra = styled.span`
  margin-left: 0.4em;
  color: rgba(255, 246, 227, 0.65);
  font-weight: 500;
`;

const Badge = styled.span<{ $live: boolean }>`
  padding: 0.38rem 0.75rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
  color: #2a1c08;
  background: ${GOLD};

  ${({ $live }) =>
    $live &&
    css`
      &::before {
        content: '';
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-right: 0.4rem;
        border-radius: 50%;
        background: #b3261e;
        vertical-align: 1px;
      }
    `}
`;

const Bottom = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.9rem;

  > div {
    flex: 1;
    min-width: 0;
  }
`;

const IconRing = styled.span`
  flex-shrink: 0;
  align-self: center;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  color: ${GOLD};
  background: rgba(224, 184, 102, 0.1);
  border: 1px solid rgba(224, 184, 102, 0.35);
`;

const Title = styled.h3`
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(1.35rem, 2.1vw, 1.75rem);
  font-weight: 600;
  line-height: 1.15;
  color: #fff;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
`;

const Text = styled.p`
  margin: 0.35rem 0 0;
  max-width: 46ch;
  font-size: 0.92rem;
  line-height: 1.5;
  color: rgba(255, 246, 227, 0.82);
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.6);
`;

const Arrow = styled.span`
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: ${CREAM};
  border: 1px solid rgba(255, 236, 200, 0.35);
  background: rgba(20, 13, 5, 0.35);
  transition:
    opacity 0.3s ease,
    background 0.3s ease,
    color 0.3s ease,
    transform 0.3s ease;

  /* Mouse users see the arrow on hover only; touch screens keep it. */
  @media (hover: hover) {
    opacity: 0;
    transform: translateX(-6px);
  }

  ${Tile}:hover &,
  ${Tile}:focus-visible & {
    background: ${GOLD};
    color: #2a1c08;
    border-color: ${GOLD};
    opacity: 1;
    transform: rotate(45deg);
  }
`;
