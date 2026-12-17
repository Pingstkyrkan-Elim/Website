import React from 'react';
import styled, { css, keyframes } from 'styled-components';

// "Du är världens ljus" (Matteus 5:14) — the youth version of the Pre-Teens
// "Tänd ljuset" button: the title is an unlit neon sign that flickers on
// letter by letter, and the edges of the whole screen light up.

export const NEON_TITLE = 'DU ÄR VÄRLDENS LJUS';

const NEON = ['#8b5cf6', '#a855f7', '#ec4899', '#f472b6', '#06b6d4', '#84cc16'];

/** Colour of letter `i` of `total`, spread across the neon palette. */
export const neonColor = (i: number, total: number): string =>
  NEON[Math.min(NEON.length - 1, Math.floor((i / total) * NEON.length))];

// ── Animations ────────────────────────────────────────────────────────────────

const flickerOn = keyframes`
  0%   { opacity: 0.12; }
  8%   { opacity: 1; }
  12%  { opacity: 0.2; }
  22%  { opacity: 1; }
  26%  { opacity: 0.45; }
  34%  { opacity: 1; }
  100% { opacity: 1; }
`;

const hum = keyframes`
  0%, 100% { filter: brightness(1); }
  50%      { filter: brightness(1.18); }
`;

const invite = keyframes`
  0%   { transform: scale(1);   opacity: 0.7; }
  100% { transform: scale(1.7); opacity: 0; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const burst = keyframes`
  from { transform: translate(-50%, -50%) scale(0.2); opacity: 0; }
  to   { transform: translate(-50%, -50%) scale(1);   opacity: 1; }
`;

const noMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// ── Styles ────────────────────────────────────────────────────────────────────

const Section = styled.section<{ $lit: boolean }>`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 7rem 2rem 4rem;
  text-align: center;
  background: ${({ $lit }) =>
    $lit
      ? 'linear-gradient(180deg, #0d0820 0%, #140a2a 50%, #0d0820 100%)'
      : '#06040f'};
  transition: background 0.8s ease;
`;

/* Coloured light spilling out behind the sign once it is lit. */
const Glow = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: min(1100px, 140vw);
  aspect-ratio: 2 / 1;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(
    closest-side,
    rgba(236, 72, 153, 0.32),
    rgba(139, 92, 246, 0.22) 45%,
    rgba(6, 182, 212, 0.08) 70%,
    transparent
  );
  filter: blur(10px);
  animation: ${burst} 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
  ${noMotion}
`;

const Verse = styled.div<{ $lit: boolean }>`
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: ${({ $lit }) => ($lit ? '#f9a8d4' : 'rgba(255,255,255,0.35)')};
  margin-bottom: 1.4rem;
  transition: color 0.6s ease;
`;

const Sign = styled.h2`
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: clamp(2.3rem, 8vw, 5.6rem);
  line-height: 1.02;
  letter-spacing: 0.02em;
  margin: 0 auto 1.4rem;
  max-width: 14ch;
`;

const Word = styled.span`
  display: inline-block;
  white-space: nowrap;
  margin: 0 0.22em;
`;

const Letter = styled.span<{ $lit: boolean; $color: string; $i: number }>`
  display: inline-block;
  color: transparent;
  -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.16);
  transition: color 0.3s ease;

  ${({ $lit, $color, $i }) =>
    $lit &&
    css`
      color: #fff;
      -webkit-text-stroke: 1.5px ${$color};
      text-shadow:
        0 0 4px #fff,
        0 0 10px ${$color},
        0 0 22px ${$color},
        0 0 46px ${$color},
        0 0 80px ${$color}99;
      animation:
        ${flickerOn} 0.9s linear ${$i * 0.05}s both,
        ${hum} 3.5s ease-in-out ${1 + $i * 0.05}s infinite;
      ${noMotion}
    `}
`;

const Subtitle = styled.p<{ $lit: boolean }>`
  margin: 0 auto 3rem;
  max-width: 36ch;
  font-size: 1.1rem;
  line-height: 1.6;
  color: ${({ $lit }) =>
    $lit ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)'};
  transition: color 0.6s ease;
`;

const PowerButton = styled.button`
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #fff;
  font-family: inherit;

  &:focus-visible {
    outline: none;
  }
  &:focus-visible > span:first-child {
    outline: 2px solid #f472b6;
    outline-offset: 6px;
  }
`;

const Orb = styled.span<{ $lit: boolean }>`
  position: relative;
  width: 92px;
  height: 92px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  transition:
    transform 0.25s ease,
    box-shadow 0.4s ease,
    background 0.4s ease;
  background: ${({ $lit }) =>
    $lit
      ? 'radial-gradient(circle at 35% 30%, #f9a8d4, #ec4899 45%, #8b5cf6 100%)'
      : 'radial-gradient(circle at 35% 30%, #241b3d, #120c24)'};
  box-shadow: ${({ $lit }) =>
    $lit
      ? '0 0 20px #ec4899, 0 0 50px rgba(236,72,153,0.6), 0 0 90px rgba(139,92,246,0.5), inset 0 0 14px rgba(255,255,255,0.6)'
      : '0 0 0 1px rgba(255,255,255,0.12), 0 10px 30px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)'};

  ${PowerButton}:hover & {
    transform: scale(1.06);
  }
  ${PowerButton}:active & {
    transform: scale(0.95);
  }

  /* Rotating neon ring around the button. */
  &::before {
    content: '';
    position: absolute;
    inset: -7px;
    border-radius: 50%;
    padding: 2px;
    background: conic-gradient(#8b5cf6, #ec4899, #06b6d4, #84cc16, #8b5cf6);
    -webkit-mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: ${({ $lit }) => ($lit ? 1 : 0.55)};
    animation: ${spin} ${({ $lit }) => ($lit ? '3s' : '9s')} linear infinite;
    ${noMotion}
  }

  /* Pulsing invitation ring while the light is off. */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px solid #ec4899;
    opacity: 0;
    ${({ $lit }) =>
      !$lit &&
      css`
        animation: ${invite} 2s ease-out infinite;
      `}
    ${noMotion}
  }

  svg {
    color: ${({ $lit }) => ($lit ? '#fff' : 'rgba(255,255,255,0.75)')};
    filter: ${({ $lit }) => ($lit ? 'drop-shadow(0 0 6px #fff)' : 'none')};
    transition: color 0.3s ease;
  }
`;

const Label = styled.span<{ $lit: boolean }>`
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: ${({ $lit }) => ($lit ? '#f9a8d4' : 'rgba(255,255,255,0.75)')};
`;

/* Neon light around the edges of the screen while the sign is lit. */
export const ScreenGlow = styled.div<{ $lit: boolean }>`
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  opacity: ${({ $lit }) => ($lit ? 1 : 0)};
  transition: opacity 0.9s ease;
  box-shadow:
    inset 0 0 70px rgba(139, 92, 246, 0.45),
    inset 0 0 160px rgba(236, 72, 153, 0.18);
`;

// ── Component ─────────────────────────────────────────────────────────────────

const PowerIcon: React.FC = () => (
  <svg
    width='34'
    height='34'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M12 2v9' />
    <path d='M18.36 6.64a9 9 0 1 1-12.73 0' />
  </svg>
);

interface Props {
  lit: boolean;
  onToggle: () => void;
}

const NeonLightSection: React.FC<Props> = ({ lit, onToggle }) => {
  const words = NEON_TITLE.split(' ');
  const total = NEON_TITLE.replace(/ /g, '').length;
  let index = 0;

  return (
    <Section $lit={lit} aria-labelledby='varldens-ljus'>
      {lit && <Glow />}
      <Verse $lit={lit}>Matteus 5:14</Verse>
      <Sign id='varldens-ljus' aria-label={NEON_TITLE}>
        {words.map(word => (
          <Word key={word} aria-hidden='true'>
            {Array.from(word).map(ch => {
              const i = index++;
              return (
                <Letter key={i} $lit={lit} $i={i} $color={neonColor(i, total)}>
                  {ch}
                </Letter>
              );
            })}
          </Word>
        ))}
      </Sign>
      <Subtitle $lit={lit}>
        {lit
          ? 'En stad uppe på ett berg kan inte döljas. Låt ditt ljus lysa!'
          : 'Du ska lysa som en stad på ett berg.'}
      </Subtitle>
      <PowerButton type='button' aria-pressed={lit} onClick={onToggle}>
        <Orb $lit={lit}>
          <PowerIcon />
        </Orb>
        <Label $lit={lit}>{lit ? 'Släck ljuset' : 'Tänd ljuset!'}</Label>
      </PowerButton>
    </Section>
  );
};

export default NeonLightSection;
