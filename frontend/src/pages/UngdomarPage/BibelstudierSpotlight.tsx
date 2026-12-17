import React, { useEffect, useState } from 'react';
import styled, { createGlobalStyle, css, keyframes } from 'styled-components';
import { formatUntil, nextWeekly } from '../../utils/schedule';

// Bibelstudier: every Wednesday at 18:00.
export const BIBELSTUDIER_WEEKDAY = 3;
export const BIBELSTUDIER_HOUR = 18;

const LIME = '#84cc16';
const CYAN = '#06b6d4';

// ── Animations ────────────────────────────────────────────────────────────────

const spinBorder = keyframes`
  to { --bibel-angle: 360deg; }
`;

const ring = keyframes`
  0%   { transform: scale(0.85); opacity: 0.7; }
  100% { transform: scale(1.6);  opacity: 0; }
`;

const blink = keyframes`
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.35; }
`;

const reducedMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// ── Styles ────────────────────────────────────────────────────────────────────

const Section = styled.section`
  padding: 0 2rem 5rem;
  position: relative;
  isolation: isolate;
`;

/* Animated neon border: a rotating conic gradient behind a 2px inset. */
const AngleProperty = createGlobalStyle`
  @property --bibel-angle {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
  }
`;

const Card = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  position: relative;
  border-radius: 28px;
  padding: 2px;
  background: conic-gradient(
    from var(--bibel-angle),
    ${LIME},
    ${CYAN},
    #8b5cf6,
    ${CYAN},
    ${LIME}
  );
  animation: ${spinBorder} 6s linear infinite;
  box-shadow:
    0 0 32px rgba(132, 204, 22, 0.35),
    0 0 90px rgba(6, 182, 212, 0.18);
  ${reducedMotion}
`;

const Inner = styled.div`
  border-radius: 26px;
  background:
    radial-gradient(
      120% 140% at 0% 0%,
      rgba(132, 204, 22, 0.16),
      transparent 55%
    ),
    radial-gradient(
      90% 120% at 100% 100%,
      rgba(6, 182, 212, 0.14),
      transparent 60%
    ),
    #0b0818;
  padding: 2.6rem 3rem;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 2.5rem;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    text-align: center;
    justify-items: center;
    gap: 1.6rem;
    padding: 2.2rem 1.5rem;
  }
`;

const IconOrb = styled.div`
  position: relative;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #ecfccb;
  background: radial-gradient(
    circle at 35% 30%,
    rgba(190, 242, 100, 0.45),
    rgba(132, 204, 22, 0.15) 60%,
    transparent 70%
  );
  border: 1.5px solid rgba(190, 242, 100, 0.7);
  box-shadow:
    0 0 24px rgba(132, 204, 22, 0.6),
    inset 0 0 24px rgba(132, 204, 22, 0.35);

  &::before,
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1.5px solid rgba(132, 204, 22, 0.55);
    animation: ${ring} 2.6s ease-out infinite;
    ${reducedMotion}
  }
  &::after {
    animation-delay: 1.3s;
  }

  svg {
    filter: drop-shadow(0 0 6px rgba(190, 242, 100, 0.9));
  }
`;

const Text = styled.div`
  min-width: 0;
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: ${LIME};
  margin-bottom: 0.6rem;
`;

const LiveDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${LIME};
  box-shadow: 0 0 10px ${LIME};
  animation: ${blink} 1.6s ease-in-out infinite;
  ${reducedMotion}
`;

const Title = styled.h2`
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: clamp(2rem, 4.6vw, 3.1rem);
  line-height: 1;
  letter-spacing: -0.03em;
  margin: 0 0 0.8rem;
  background: linear-gradient(90deg, #ecfccb, ${LIME} 45%, ${CYAN});
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
`;

const Desc = styled.p`
  margin: 0;
  font-size: 1.02rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.68);
  max-width: 46ch;

  @media (max-width: 900px) {
    margin: 0 auto;
  }
`;

const When = styled.div`
  text-align: center;
  padding: 1.4rem 1.8rem;
  border-radius: 20px;
  background: rgba(132, 204, 22, 0.07);
  border: 1px solid rgba(132, 204, 22, 0.28);
  min-width: 220px;
`;

const Day = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.85);
`;

const Time = styled.div`
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: clamp(3.2rem, 7vw, 4.4rem);
  line-height: 1.05;
  color: #f7fee7;
  text-shadow:
    0 0 6px ${LIME},
    0 0 18px ${LIME},
    0 0 42px rgba(132, 204, 22, 0.7);
`;

const Next = styled.div`
  margin-top: 0.5rem;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.6);

  strong {
    color: ${CYAN};
    font-weight: 600;
    white-space: nowrap;
  }
`;

// ── Component ─────────────────────────────────────────────────────────────────

const BookIcon: React.FC = () => (
  <svg
    width='46'
    height='46'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.5'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z' />
    <path d='M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z' />
  </svg>
);

const useNow = (intervalMs: number) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
};

const BibelstudierSpotlight: React.FC = () => {
  const now = useNow(30000);
  const next = nextWeekly(now, BIBELSTUDIER_WEEKDAY, BIBELSTUDIER_HOUR);
  const nextLabel = next.toLocaleDateString('sv-SE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <Section id='bibelstudier' aria-labelledby='bibelstudier-title'>
      <AngleProperty />
      <Card>
        <Inner>
          <IconOrb>
            <BookIcon />
          </IconOrb>

          <Text>
            <Eyebrow>
              <LiveDot /> Varje vecka
            </Eyebrow>
            <Title id='bibelstudier-title'>Bibelstudier</Title>
            <Desc>
              Öppna Bibeln tillsammans med andra unga. Äkta frågor, ärliga svar
              och samtal om tro, tvivel och livet — alla är välkomna, oavsett
              var du står.
            </Desc>
          </Text>

          <When>
            <Day>Onsdagar</Day>
            <Time>18:00</Time>
            <Next>
              Nästa: {nextLabel} ·{' '}
              <strong>{formatUntil(next.getTime() - now.getTime())}</strong>
            </Next>
          </When>
        </Inner>
      </Card>
    </Section>
  );
};

export default BibelstudierSpotlight;
