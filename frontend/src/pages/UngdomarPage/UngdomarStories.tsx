import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import {
  SectionEyebrow,
  SectionHeader,
  SectionTitle,
} from './UngdomarPage.styles';

export const INSTAGRAM_URL = 'https://www.instagram.com/ungaelim/';
export const INSTAGRAM_HANDLE = 'ungaelim';

export interface Story {
  image: string;
  title: string;
  text: string;
  /** CSS object-position, for photos that are not portrait */
  focus?: string;
}

const DIR = '/images/ungdomar-stories';

/** Photos from @ungaelim. Portrait (9:16) photos fill the phone best. */
export const STORIES: Story[] = [
  {
    image: `${DIR}/fredagsgang.webp`,
    title: 'Fredagsgänget',
    text: 'Varje fredag kl 19:00 – kom som du är',
  },
  {
    image: `${DIR}/spelkvall.webp`,
    title: 'Spelkväll 🎮',
    text: 'Spänning in i det sista',
  },
  {
    image: `${DIR}/temafest.webp`,
    title: 'Temafest 🤠',
    text: 'Rosa hattar och massor av skratt',
  },
  {
    image: `${DIR}/gospelbuss.webp`,
    title: 'På väg till gospel 🎈',
    text: 'Bussresa med stil',
  },
  {
    image: `${DIR}/konsert.webp`,
    title: 'Follow Jesus 🔥',
    text: 'Full fart framför scenen',
  },
  {
    image: `${DIR}/lager.webp`,
    title: 'Läger ⛺',
    text: 'Dragkamp, lek och nya vänner',
  },
  {
    image: `${DIR}/skatepark.webp`,
    title: 'Sommarkväll 🌆',
    text: 'Häng i skateparken',
  },
  {
    image: `${DIR}/midsommar.webp`,
    title: 'Midsommar 🌼',
    text: 'Blommor, vänner och sommarkväll',
    focus: '45% center',
  },
  {
    image: `${DIR}/midsommarlunch.webp`,
    title: 'Midsommarlunch 🇸🇪',
    text: 'To: you – from: Ungaelim',
  },
  {
    image: `${DIR}/lovsangskvall.webp`,
    title: 'Lovsångskväll 🙌',
    text: 'To break every chain',
  },
  {
    image: `${DIR}/pa-tur.webp`,
    title: 'På tur 🚇',
    text: 'Äventyr tillsammans',
    focus: '35% center',
  },
  {
    image: `${DIR}/lovsang.webp`,
    title: 'Lovsång 🎶',
    text: 'Kom – det finns plats för dig',
  },
  {
    image: `${DIR}/utomhusmote.webp`,
    title: 'Utomhusmöte',
    text: 'Jesus is King ❤️',
  },
  {
    image: `${DIR}/kvallsaventyr.webp`,
    title: 'Kvällsäventyr 🌙',
    text: 'Gänget samlat',
  },
];

const STORY_MS = 5000;

const wrap = (i: number, n: number) => ((i % n) + n) % n;

/** Plays only while on screen, the tab is visible and nobody is hovering. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([e]) => setOnScreen(e.isIntersecting),
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, onScreen };
}

const UngdomarStories: React.FC<{ stories?: Story[] }> = ({
  stories = STORIES,
}) => {
  const n = stories.length;
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const { ref, onScreen } = useOnScreen<HTMLElement>();
  const [reduceMotion] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const go = useCallback((i: number) => setIndex(wrap(i, n)), [n]);
  const playing = onScreen && !hovering && !reduceMotion;

  // Preload the photos so the switch is instant.
  useEffect(() => {
    stories.forEach(s => {
      const img = new Image();
      img.src = s.image;
    });
  }, [stories]);

  if (n === 0) return null;
  const story = stories[index];
  const neighbours = [-2, -1, 1, 2].map(o => ({
    offset: o,
    i: wrap(index + o, n),
  }));

  return (
    <Section ref={ref} aria-labelledby='ungdomar-stories'>
      <SectionHeader>
        <SectionEyebrow>Följ med</SectionEyebrow>
        <SectionTitle id='ungdomar-stories'>
          Livet på <em>Unga Elim</em>
        </SectionTitle>
      </SectionHeader>

      <Stage>
        <Glow aria-hidden='true' />

        {neighbours.map(({ offset, i }) => (
          <Side
            key={offset}
            type='button'
            $offset={offset}
            onClick={() => go(i)}
            aria-label={`Visa story: ${stories[i].title}`}
          >
            <img
              src={stories[i].image}
              style={{ objectPosition: stories[i].focus ?? 'center' }}
              alt=''
              loading='lazy'
            />
          </Side>
        ))}

        <Phone
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          <Screen>
            {stories.map((s, i) => (
              <Slide
                key={s.image + i}
                src={s.image}
                style={{ objectPosition: s.focus ?? 'center' }}
                alt={i === index ? `${s.title} – ${s.text}` : ''}
                aria-hidden={i !== index}
                $on={i === index}
                $animate={!reduceMotion}
              />
            ))}
            <TopShade aria-hidden='true' />

            <Bars aria-hidden='true'>
              {stories.map((s, i) => (
                <Bar key={s.image + i}>
                  {i < index && <Fill $full />}
                  {i === index && (
                    <Fill
                      key={index}
                      $running={playing}
                      $duration={STORY_MS}
                      $static={reduceMotion}
                      onAnimationEnd={() => go(index + 1)}
                    />
                  )}
                </Bar>
              ))}
            </Bars>

            <Who>
              <Avatar aria-hidden='true'>
                <span>UE</span>
              </Avatar>
              {INSTAGRAM_HANDLE}
            </Who>

            <Caption aria-live='polite'>
              <strong>{story.title}</strong>
              <span>{story.text}</span>
            </Caption>

            <TapZone
              type='button'
              $side='left'
              onClick={() => go(index - 1)}
              aria-label='Föregående story'
            />
            <TapZone
              type='button'
              $side='right'
              onClick={() => go(index + 1)}
              aria-label='Nästa story'
            />
          </Screen>
        </Phone>
      </Stage>

      <Follow href={INSTAGRAM_URL} target='_blank' rel='noopener noreferrer'>
        <InstagramGlyph />
        Följ @{INSTAGRAM_HANDLE} på Instagram
      </Follow>
    </Section>
  );
};

export default UngdomarStories;

const InstagramGlyph = () => (
  <svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true'>
    <rect
      x='2.5'
      y='2.5'
      width='19'
      height='19'
      rx='5.5'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
    />
    <circle
      cx='12'
      cy='12'
      r='4.3'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
    />
    <circle cx='17.4' cy='6.6' r='1.3' fill='currentColor' />
  </svg>
);

// ── Styles ────────────────────────────────────────────────────────────────────

const PINK = '#ec4899';
const PURPLE = '#8b5cf6';

const progress = keyframes`
  from { width: 0; }
  to   { width: 100%; }
`;

const Section = styled.section`
  position: relative;
  padding: 6rem 1.5rem 5rem;
  overflow: hidden;
  isolation: isolate;
`;

const Stage = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 600px;

  @media (max-width: 640px) {
    min-height: 0;
  }
`;

const Glow = styled.div`
  position: absolute;
  z-index: -1;
  width: min(720px, 120vw);
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(
    closest-side,
    rgba(236, 72, 153, 0.28),
    rgba(139, 92, 246, 0.18) 50%,
    transparent
  );
  filter: blur(20px);
`;

const SIDE = {
  '-2': { x: -430, r: -10, y: 50, w: 130, o: 0.3 },
  '-1': { x: -255, r: -6, y: 20, w: 170, o: 0.55 },
  '1': { x: 255, r: 6, y: 20, w: 170, o: 0.55 },
  '2': { x: 430, r: 10, y: 50, w: 130, o: 0.3 },
} as const;

const Side = styled.button<{ $offset: number }>`
  position: absolute;
  left: 50%;
  top: 50%;
  padding: 0;
  cursor: pointer;
  aspect-ratio: 9 / 16;
  border-radius: 22px;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.15);
  background: #111;
  transition:
    opacity 0.4s ease,
    transform 0.4s ease;

  ${({ $offset }) => {
    const s = SIDE[String($offset) as keyof typeof SIDE];
    return css`
      width: ${s.w}px;
      opacity: ${s.o};
      transform: translate(calc(-50% + ${s.x}px), calc(-50% + ${s.y}px))
        rotate(${s.r}deg);

      &:hover,
      &:focus-visible {
        opacity: 0.9;
        transform: translate(calc(-50% + ${s.x}px), calc(-50% + ${s.y - 8}px))
          rotate(${s.r}deg);
      }
    `;
  }}

  &:focus-visible {
    outline: 2px solid ${PINK};
    outline-offset: 3px;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  @media (max-width: 1000px) {
    ${({ $offset }) =>
      Math.abs($offset) === 2 &&
      css`
        display: none;
      `}
  }

  @media (max-width: 640px) {
    display: none;
  }
`;

const Phone = styled.div`
  position: relative;
  z-index: 2;
  width: 300px;
  aspect-ratio: 9 / 16;
  padding: 10px;
  border-radius: 34px;
  background: #111;
  box-shadow:
    0 0 0 2px rgba(236, 72, 153, 0.6),
    0 0 40px rgba(236, 72, 153, 0.45),
    0 0 90px rgba(139, 92, 246, 0.35),
    0 40px 80px rgba(0, 0, 0, 0.6);

  @media (max-width: 640px) {
    width: min(300px, 82vw);
  }
`;

const Screen = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 26px;
  overflow: hidden;
  background: #000;
  color: #fff;
`;

const Slide = styled.img<{ $on: boolean; $animate: boolean }>`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: ${({ $on }) => ($on ? 1 : 0)};
  transform: scale(${({ $on, $animate }) => ($on && $animate ? 1.08 : 1)});
  transition:
    opacity 0.5s ease,
    transform ${STORY_MS}ms linear;
`;

const TopShade = styled.div`
  position: absolute;
  inset: 0 0 auto;
  height: 100px;
  z-index: 2;
  background: linear-gradient(rgba(0, 0, 0, 0.55), transparent);
`;

const Bars = styled.div`
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  z-index: 3;
  display: flex;
  gap: 4px;
`;

const Bar = styled.div`
  flex: 1;
  height: 3px;
  border-radius: 3px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.35);
`;

const Fill = styled.i<{
  $full?: boolean;
  $running?: boolean;
  $duration?: number;
  $static?: boolean;
}>`
  display: block;
  height: 100%;
  background: #fff;
  width: ${({ $full, $static }) => ($full || $static ? '100%' : '0')};

  ${({ $full, $static, $duration, $running }) =>
    !$full &&
    !$static &&
    css`
      animation: ${progress} ${$duration}ms linear forwards;
      animation-play-state: ${$running ? 'running' : 'paused'};
    `}
`;

const Who = styled.div`
  position: absolute;
  top: 24px;
  left: 12px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  font-weight: 600;
`;

const Avatar = styled.span`
  width: 30px;
  height: 30px;
  padding: 2px;
  border-radius: 50%;
  background: conic-gradient(#f59e0b, ${PINK}, ${PURPLE}, #f59e0b);

  span {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #111;
    font-size: 0.6rem;
    font-weight: 800;
  }
`;

const Caption = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 3;
  padding: 3rem 1rem 1.1rem;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
  pointer-events: none;

  strong {
    display: block;
    font-size: 1.15rem;
  }
  span {
    font-size: 0.85rem;
    opacity: 0.85;
  }
`;

const TapZone = styled.button<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 60px;
  bottom: 0;
  z-index: 4;
  ${({ $side }) =>
    $side === 'left'
      ? css`
          left: 0;
          width: 35%;
        `
      : css`
          right: 0;
          width: 65%;
        `}
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${PINK};
    outline-offset: -4px;
    border-radius: 20px;
  }
`;

const Follow = styled.a`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: max-content;
  max-width: 100%;
  margin: 2.8rem auto 0;
  padding: 0.95rem 1.8rem;
  border-radius: 999px;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  background: linear-gradient(90deg, ${PURPLE}, ${PINK}, #f59e0b);
  box-shadow: 0 10px 40px rgba(236, 72, 153, 0.4);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  &:hover,
  &:focus-visible {
    transform: translateY(-3px);
    box-shadow: 0 16px 50px rgba(236, 72, 153, 0.55);
  }

  &:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 3px;
  }
`;
