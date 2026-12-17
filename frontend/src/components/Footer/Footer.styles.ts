import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';

const GOLD = '#d4a853';
const GOLD_BRIGHT = '#f0c040';

// ── Wrapper & background ──────────────────────────────────────────────────────

export const FooterWrapper = styled.footer`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin-top: auto;
  color: #fff;
  padding: 5rem 0 0;
  background: #0d0a07;
`;

/* The church interior photo, darkened with warm gradients so text stays
   readable. Fixed (parallax) on desktop; a normal layer on touch devices,
   where background-attachment: fixed is unsupported or janky. */
export const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  z-index: -2;
  background:
    linear-gradient(
      180deg,
      rgba(13, 10, 7, 0.97) 0%,
      rgba(13, 10, 7, 0.82) 35%,
      rgba(13, 10, 7, 0.9) 75%,
      rgba(13, 10, 7, 0.98) 100%
    ),
    radial-gradient(
      60% 50% at 80% 0%,
      rgba(212, 168, 83, 0.18),
      transparent 70%
    ),
    url('/images/home-hero.webp') center 35% / cover no-repeat fixed;

  @media (max-width: 1024px), (hover: none) {
    background-attachment: scroll, scroll, scroll;
  }
`;

/* Huge outlined wordmark fading out at the bottom of the footer. */
export const Wordmark = styled.div`
  position: absolute;
  left: 50%;
  bottom: -0.18em;
  transform: translateX(-50%);
  z-index: -1;
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 700;
  font-size: clamp(7rem, 24vw, 20rem);
  line-height: 1;
  letter-spacing: 0.08em;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 1px rgba(212, 168, 83, 0.14);
  pointer-events: none;
  user-select: none;
  mask-image: linear-gradient(180deg, #000 20%, transparent 85%);
  -webkit-mask-image: linear-gradient(180deg, #000 20%, transparent 85%);
`;

export const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;

  @media (min-width: 768px) {
    padding: 0 3rem;
  }
`;

// ── Welcome band ──────────────────────────────────────────────────────────────

export const CtaBand = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  padding: 2.2rem 2.6rem;
  margin-bottom: 4rem;
  border-radius: 24px;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08),
    rgba(255, 255, 255, 0.03)
  );
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px) saturate(1.2);
  -webkit-backdrop-filter: blur(14px) saturate(1.2);

  @media (max-width: 860px) {
    flex-direction: column;
    align-items: flex-start;
    padding: 2rem 1.6rem;
  }
`;

export const CtaEyebrow = styled.div`
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: ${GOLD};
  margin-bottom: 0.6rem;
`;

export const CtaTitle = styled.h2`
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 600;
  font-size: clamp(1.6rem, 3.4vw, 2.3rem);
  line-height: 1.15;
  margin: 0 0 0.5rem;
  color: #fff;

  em {
    font-style: italic;
    color: ${GOLD_BRIGHT};
  }
`;

export const CtaText = styled.p`
  margin: 0;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.65);
`;

export const CtaActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  flex-shrink: 0;
`;

const pill = css`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.85rem 1.5rem;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
  &:focus-visible {
    outline: 2px solid ${GOLD_BRIGHT};
    outline-offset: 3px;
  }
`;

export const PrimaryAction = styled.a`
  ${pill}
  color: #1a1208;
  background: linear-gradient(135deg, ${GOLD_BRIGHT}, ${GOLD});
  box-shadow: 0 8px 24px rgba(212, 168, 83, 0.3);

  &:hover {
    box-shadow: 0 12px 32px rgba(212, 168, 83, 0.45);
  }
`;

export const SecondaryAction = styled(Link)`
  ${pill}
  color: #fff;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.18);

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.32);
  }
`;

// ── Columns ───────────────────────────────────────────────────────────────────

export const FooterGrid = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 1.45fr 1.15fr 1.3fr;
  gap: 2.5rem;

  @media (max-width: 960px) {
    grid-template-columns: 1fr 1fr;
    gap: 2.5rem;
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
    gap: 2.2rem;
  }
`;

export const FooterBrand = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const BrandName = styled.div`
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 1.45rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.01em;
  line-height: 1.2;
`;

export const BrandTagline = styled.p`
  margin: 0;
  font-size: 0.88rem;
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.65;
  max-width: 260px;
`;

export const SocialLinks = styled.div`
  display: flex;
  gap: 0.6rem;
  margin-top: 0.4rem;
`;

export const SocialLink = styled.a`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;

  &:hover {
    color: ${GOLD_BRIGHT};
    background: rgba(212, 168, 83, 0.14);
    border-color: rgba(212, 168, 83, 0.4);
    transform: translateY(-2px);
  }

  .icon {
    width: 17px;
    height: 17px;
    fill: currentColor;
  }
`;

export const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const SectionLabel = styled.h3`
  margin: 0;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${GOLD};
  display: flex;
  align-items: center;
  gap: 0.6rem;

  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, rgba(212, 168, 83, 0.35), transparent);
  }
`;

export const ContactInfo = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const ContactLink = styled.a`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.45rem 0.6rem;
  margin: 0 -0.6rem;
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.88rem;
  line-height: 1.5;
  text-decoration: none;
  overflow-wrap: anywhere;
  transition:
    background 0.2s ease,
    color 0.2s ease;

  svg {
    flex-shrink: 0;
    margin-top: 3px;
    color: ${GOLD};
  }

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.06);
  }
  &:focus-visible {
    outline: 2px solid ${GOLD_BRIGHT};
    outline-offset: 1px;
  }
`;

export const ServiceRows = styled.div`
  display: flex;
  flex-direction: column;
`;

export const ServiceRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.25rem 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.1);

  &:last-child {
    border-bottom: none;
  }
`;

export const ServiceDay = styled.span`
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
`;

export const ServiceTime = styled.span`
  font-size: 0.9rem;
  font-weight: 600;
  color: ${GOLD_BRIGHT};
  white-space: nowrap;
`;

export const DonationRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

export const DonationRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.09);
`;

export const DonationLabel = styled.div`
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${GOLD};
`;

export const DonationValue = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.03em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

export const CopyButton = styled.button<{ $copied: boolean }>`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  font: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  color: ${({ $copied }) => ($copied ? '#1a1208' : 'rgba(255,255,255,0.8)')};
  background: ${({ $copied }) =>
    $copied ? GOLD_BRIGHT : 'rgba(255, 255, 255, 0.08)'};
  border: 1px solid
    ${({ $copied }) => ($copied ? GOLD_BRIGHT : 'rgba(255, 255, 255, 0.16)')};
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    border-color: ${GOLD};
  }
  &:focus-visible {
    outline: 2px solid ${GOLD_BRIGHT};
    outline-offset: 2px;
  }
`;

export const DonationNote = styled.div`
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.45);
  font-style: italic;
  margin-top: 0.1rem;
`;

// ── Bottom bar ────────────────────────────────────────────────────────────────

export const BottomBar = styled.div`
  margin-top: 4rem;
  padding: 1.5rem 0 1.8rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
`;

export const Copyright = styled.p`
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.45);
  margin: 0;

  a {
    color: ${GOLD};
    text-decoration: none;
    &:hover {
      color: ${GOLD_BRIGHT};
    }
  }
`;

export const BottomRight = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
`;

export const LocationNote = styled.p`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.45);
  margin: 0;
`;

export const BackToTop = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0.95rem;
  border-radius: 999px;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;

  svg {
    transition: transform 0.2s ease;
  }
  &:hover {
    color: ${GOLD_BRIGHT};
    background: rgba(212, 168, 83, 0.12);
  }
  &:hover svg {
    transform: translateY(-2px);
  }
  &:focus-visible {
    outline: 2px solid ${GOLD_BRIGHT};
    outline-offset: 2px;
  }
`;
