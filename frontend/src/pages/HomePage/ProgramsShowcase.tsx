import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { ArrowRight, BookOpen } from 'lucide-react';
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

const Visual: React.FC<{ program: Program }> = ({ program }) =>
  program.image ? (
    <img src={program.image} alt='' loading='lazy' decoding='async' />
  ) : (
    <Placeholder>
      <BookOpen strokeWidth={1.4} />
    </Placeholder>
  );

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * Split layout: a calm list of programs on the left and one large photo on
 * the right that follows the hovered/focused program. On small screens the
 * big photo is dropped and each row carries its own thumbnail.
 */
const ProgramsShowcase: React.FC = () => {
  const now = useNow();
  const status = programStatus(now);
  const { ref, shown } = useRevealOnce<HTMLDivElement>();
  const [activeId, setActiveId] = useState<string>(
    () => status?.id ?? PROGRAMS[0].id
  );
  const active = PROGRAMS.find(p => p.id === activeId) ?? PROGRAMS[0];

  return (
    <Wrap ref={ref}>
      <Menu>
        {PROGRAMS.map((p, i) => {
          const badge = status?.id === p.id ? status.kind : null;
          return (
            <li key={p.id}>
              <Row
                to={p.to}
                aria-label={`${p.title}, ${p.whenLong}. ${p.linkLabel}`}
                $active={p.id === active.id}
                $shown={shown}
                $delay={0.1 + i * 0.06}
                onMouseEnter={() => setActiveId(p.id)}
                onFocus={() => setActiveId(p.id)}
              >
                <Thumb aria-hidden='true'>
                  <Visual program={p} />
                </Thumb>
                <When>{p.when}</When>
                <Name>
                  <h3>{p.title}</h3>
                  {badge && (
                    <Badge $live={badge === 'live'}>
                      {badge === 'live' ? 'Pågår nu' : 'Nästa'}
                    </Badge>
                  )}
                </Name>
                <Arrow aria-hidden='true'>
                  <ArrowRight size={18} />
                </Arrow>
              </Row>
            </li>
          );
        })}
      </Menu>

      {/* Mouse shortcut to the active program; the list rows are the
          accessible links, so this one is hidden from screen readers. */}
      <Stage to={active.to} aria-hidden='true' tabIndex={-1}>
        {PROGRAMS.map(p => (
          <Slide
            key={p.id}
            $on={p.id === active.id}
            $poster={p.poster?.background}
            data-program={p.id}
          >
            <Visual program={p} />
          </Slide>
        ))}
        <Caption>
          <p data-testid='program-caption'>{active.text}</p>
          <span>
            {active.linkLabel} <ArrowRight size={15} />
          </span>
        </Caption>
      </Stage>
    </Wrap>
  );
};

export default ProgramsShowcase;

// ── Styles ────────────────────────────────────────────────────────────────────

const GOLD = '#e0b866';
const CREAM = '#fff6e3';
const PANEL = '#1c140c';
const LINE = 'rgba(255, 236, 200, 0.16)';
const MOBILE = '860px';

const rise = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Wrap = styled.div`
  position: relative;
  z-index: 2;
  width: min(1120px, 100%);
  margin: 0 auto 2rem;
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 2.5rem;
  align-items: stretch;
  color: ${CREAM};

  @media (max-width: ${MOBILE}) {
    grid-template-columns: 1fr;
  }
`;

const Menu = styled.ul`
  list-style: none;
  margin: 0;
  padding: 1.4rem 1.6rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-radius: 24px;
  background: ${PANEL};
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.45);

  li:first-child a {
    border-top: none;
  }
  li:last-child a {
    border-bottom: none;
  }
  li + li a {
    border-top: none;
  }

  @media (max-width: ${MOBILE}) {
    padding: 0.6rem 1rem;
    border-radius: 20px;
  }
`;

const Row = styled(Link)<{ $active: boolean; $shown: boolean; $delay: number }>`
  display: grid;
  grid-template-columns: 132px 1fr 28px;
  align-items: center;
  gap: 1rem;
  padding: 1.05rem 0.5rem;
  color: ${CREAM};
  text-decoration: none;
  border-top: 1px solid ${LINE};
  border-bottom: 1px solid ${LINE};
  transition:
    padding 0.3s ease,
    background 0.3s ease;
  opacity: 0;
  ${({ $shown, $delay }) =>
    $shown &&
    css`
      animation: ${rise} 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${$delay}s both;
    `}

  h3 {
    margin: 0;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: clamp(1.3rem, 2.1vw, 1.6rem);
    font-weight: 500;
    line-height: 1.2;
    color: ${({ $active }) => ($active ? GOLD : '#fff')};
    transition: color 0.3s ease;
  }

  ${({ $active }) =>
    $active &&
    css`
      padding-left: 1.1rem;
    `}

  &:focus-visible {
    outline: 2px solid ${GOLD};
    outline-offset: 2px;
    border-radius: 6px;
  }

  @media (max-width: ${MOBILE}) {
    grid-template-columns: 64px 1fr 24px;
    grid-template-areas:
      'thumb when arrow'
      'thumb name arrow';
    column-gap: 0.9rem;
    row-gap: 0.15rem;
    padding: 0.8rem 0.25rem;

    ${({ $active }) =>
      $active &&
      css`
        padding-left: 0.25rem;
      `}

    h3 {
      color: #fff;
      font-size: 1.25rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    animation: none;
    transition: none;
  }
`;

const Thumb = styled.span`
  display: none;

  @media (max-width: ${MOBILE}) {
    grid-area: thumb;
    display: block;
    width: 64px;
    height: 64px;
    border-radius: 14px;
    overflow: hidden;
    position: relative;
    background: ${PANEL};

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
`;

const When = styled.span`
  white-space: nowrap;
  font-size: 0.76rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 246, 227, 0.62);

  @media (max-width: ${MOBILE}) {
    grid-area: when;
    font-size: 0.72rem;
  }
`;

const Name = styled.span`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
  min-width: 0;

  @media (max-width: ${MOBILE}) {
    grid-area: name;
  }
`;

const Badge = styled.span<{ $live: boolean }>`
  padding: 0.22rem 0.55rem;
  border-radius: 999px;
  font-size: 0.62rem;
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
        margin-right: 0.35rem;
        border-radius: 50%;
        background: #b3261e;
        vertical-align: 1px;
      }
    `}
`;

const Arrow = styled.span`
  display: grid;
  place-items: center;
  color: ${GOLD};
  opacity: 0;
  transform: translateX(-8px);
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;

  ${Row}:hover &,
  ${Row}:focus-visible & {
    opacity: 1;
    transform: none;
  }

  @media (max-width: ${MOBILE}) {
    grid-area: arrow;
    opacity: 1;
    transform: none;
  }
`;

const Stage = styled(Link)`
  position: relative;
  display: block;
  min-height: 470px;
  border-radius: 24px;
  overflow: hidden;
  background: ${PANEL};
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.45);
  color: ${CREAM};
  text-decoration: none;

  @media (max-width: ${MOBILE}) {
    display: none;
  }
`;

const Slide = styled.div<{ $on: boolean; $poster?: string }>`
  position: absolute;
  inset: 0;
  opacity: ${({ $on }) => ($on ? 1 : 0)};
  transform: scale(${({ $on }) => ($on ? 1 : 1.04)});
  transition:
    opacity 0.6s ease,
    transform 1.2s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  /* Posters are shown whole, above the caption bar, never cropped. */
  ${({ $poster }) =>
    $poster &&
    css`
      background: ${$poster};
      padding: 1rem 1rem 5.2rem;

      img {
        object-fit: contain;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    transition: opacity 0.2s linear;
    transform: none;
  }
`;

const Placeholder = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: ${GOLD};
  background:
    radial-gradient(
      circle at 70% 20%,
      rgba(224, 184, 102, 0.25),
      transparent 55%
    ),
    #2a1d10;

  svg {
    width: clamp(28px, 20%, 96px);
    height: auto;
    aspect-ratio: 1;
  }
`;

const Caption = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.3rem 1.6rem;
  background: ${PANEL};

  p {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.5;
    color: rgba(255, 246, 227, 0.82);
  }

  span {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    flex-shrink: 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: ${GOLD};
  }
`;
