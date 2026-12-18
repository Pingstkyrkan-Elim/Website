import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { keyframes } from 'styled-components';
import { CalendarPlus, Check, Copy, X } from 'lucide-react';
import { copyText } from '../../utils/clipboard';

const CALENDAR_NAME = 'Pingstkyrkan Elim';

/**
 * Subscription links for the public iCal feed.
 * `apiBase` may be relative ("/api/v1") in production, so it is resolved
 * against the site's origin.
 */
export const calendarFeedUrls = (apiBase: string, origin: string) => {
  const https = new URL(
    `${apiBase.replace(/\/+$/, '')}/events/calendar.ics`,
    origin
  ).toString();
  const webcal = https.replace(/^https?:/, 'webcal:');
  return {
    https,
    webcal,
    google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(
      webcal
    )}`,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(
      https
    )}&name=${encodeURIComponent(CALENDAR_NAME)}`,
  };
};

// ── Brand-neutral platform marks ──────────────────────────────────────────────

const AppleMark = () => (
  <svg viewBox='0 0 24 24' width='22' height='22' aria-hidden='true'>
    <path
      fill='currentColor'
      d='M16.37 12.6c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.34-1.8-1.42-.15-2.77.84-3.5.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.32 1.16-.05 1.6-.75 3-.75 1.39 0 1.79.75 3.01.72 1.25-.02 2.03-1.13 2.79-2.25.88-1.29 1.24-2.54 1.26-2.6-.03-.01-2.42-.93-2.44-3.68zM14.09 5.84c.64-.77 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.1 1.78-.96 2.83 1.02.08 2.06-.52 2.7-1.29z'
    />
  </svg>
);

const GoogleMark = () => (
  <svg viewBox='0 0 24 24' width='22' height='22' aria-hidden='true'>
    <rect
      x='3'
      y='4'
      width='18'
      height='17'
      rx='3'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
    />
    <path d='M3 9h18' stroke='currentColor' strokeWidth='1.8' />
    <path
      d='M8 2.5v3M16 2.5v3'
      stroke='currentColor'
      strokeWidth='1.8'
      strokeLinecap='round'
    />
    <text
      x='12'
      y='18.2'
      textAnchor='middle'
      fontSize='8'
      fontWeight='700'
      fill='currentColor'
      fontFamily='system-ui, sans-serif'
    >
      G
    </text>
  </svg>
);

const OutlookMark = () => (
  <svg viewBox='0 0 24 24' width='22' height='22' aria-hidden='true'>
    <rect
      x='3'
      y='5'
      width='18'
      height='14'
      rx='2.5'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
    />
    <path
      d='m3.5 6.5 8.5 6 8.5-6'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
      strokeLinejoin='round'
    />
  </svg>
);

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  apiBase?: string;
}

const CalendarSubscribe: React.FC<Props> = ({
  apiBase = process.env.REACT_APP_API_URL || '/api/v1',
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstOptionRef = useRef<HTMLAnchorElement>(null);
  const urls = calendarFeedUrls(apiBase, window.location.origin);

  useEffect(() => {
    if (!open) return;
    firstOptionRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const copy = async () => {
    if (await copyText(urls.https)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <Trigger
        ref={triggerRef}
        type='button'
        onClick={() => setOpen(true)}
        aria-haspopup='dialog'
      >
        <CalendarPlus size={18} aria-hidden='true' />
        Prenumerera på kalendern
      </Trigger>

      {open &&
        createPortal(
          <Overlay onMouseDown={e => e.target === e.currentTarget && close()}>
            <Dialog
              role='dialog'
              aria-modal='true'
              aria-labelledby='cal-sub-title'
              aria-describedby='cal-sub-desc'
            >
              <CloseBtn type='button' onClick={close} aria-label='Stäng'>
                <X size={18} />
              </CloseBtn>
              <IconBadge aria-hidden='true'>
                <CalendarPlus size={26} />
              </IconBadge>
              <Title id='cal-sub-title'>Kyrkans kalender i din mobil</Title>
              <Desc id='cal-sub-desc'>
                Prenumerera en gång – gudstjänster och evenemang dyker sedan upp
                i din kalender, och ändringar uppdateras automatiskt.
              </Desc>

              <Options>
                <Option ref={firstOptionRef} href={urls.webcal}>
                  <AppleMark />
                  <span>
                    <strong>iPhone, iPad & Mac</strong>
                    <small>Apple Kalender</small>
                  </span>
                </Option>
                <Option
                  href={urls.google}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <GoogleMark />
                  <span>
                    <strong>Google Kalender</strong>
                    <small>Även Android</small>
                  </span>
                </Option>
                <Option
                  href={urls.outlook}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <OutlookMark />
                  <span>
                    <strong>Outlook</strong>
                    <small>Outlook.com & Microsoft 365</small>
                  </span>
                </Option>
              </Options>

              <LinkRow>
                <LinkField
                  readOnly
                  value={urls.https}
                  aria-label='Kalenderlänk'
                  onFocus={e => e.currentTarget.select()}
                />
                <CopyBtn type='button' onClick={copy} $copied={copied}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span aria-live='polite'>
                    {copied ? 'Kopierat' : 'Kopiera'}
                  </span>
                </CopyBtn>
              </LinkRow>
              <Hint>
                Android: välj Google Kalender. Det kan ta en stund innan
                evenemangen syns första gången.
              </Hint>
            </Dialog>
          </Overlay>,
          document.body
        )}
    </>
  );
};

export default CalendarSubscribe;

// ── Styles ────────────────────────────────────────────────────────────────────

const GOLD = '#d4a857';
const GOLD_DARK = '#a37a2c';
const INK = '#1e160c';

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

const Trigger = styled.button`
  margin-top: 2rem;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.85rem 1.5rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 225, 160, 0.45);
  background: rgba(20, 13, 5, 0.45);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #fff3d6;
  font-size: 0.98rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.35);
  transition:
    background 0.2s,
    border-color 0.2s,
    transform 0.2s;

  svg {
    color: ${GOLD};
  }

  &:hover {
    background: rgba(212, 168, 87, 0.28);
    border-color: ${GOLD};
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid ${GOLD};
    outline-offset: 3px;
  }
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: rgba(15, 10, 4, 0.6);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: ${fadeIn} 0.2s ease both;
`;

const Dialog = styled.div`
  position: relative;
  width: min(460px, 100%);
  max-height: calc(100vh - 2.5rem);
  overflow-y: auto;
  padding: 2.2rem 2rem 1.6rem;
  border-radius: 24px;
  background: linear-gradient(180deg, #fffdf8 0%, #fbf4e6 100%);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.35),
    0 0 0 1px rgba(163, 122, 44, 0.15);
  text-align: center;
  color: ${INK};
  animation: ${rise} 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;

  @media (max-width: 480px) {
    padding: 2rem 1.25rem 1.4rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(30, 22, 12, 0.06);
  color: rgba(30, 22, 12, 0.6);
  cursor: pointer;

  &:hover {
    background: rgba(30, 22, 12, 0.12);
    color: ${INK};
  }
`;

const IconBadge = styled.div`
  display: inline-grid;
  place-items: center;
  width: 60px;
  height: 60px;
  border-radius: 18px;
  color: #fff;
  background: linear-gradient(135deg, ${GOLD}, ${GOLD_DARK});
  box-shadow: 0 10px 24px rgba(163, 122, 44, 0.35);
`;

const Title = styled.h2`
  margin: 1rem 0 0.5rem;
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.01em;
`;

const Desc = styled.p`
  margin: 0 auto 1.5rem;
  max-width: 360px;
  font-size: 0.95rem;
  line-height: 1.55;
  color: rgba(30, 22, 12, 0.7);
`;

const Options = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const Option = styled.a`
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.85rem 1rem;
  border-radius: 14px;
  background: #fff;
  border: 1px solid rgba(163, 122, 44, 0.2);
  color: ${INK};
  text-decoration: none;
  text-align: left;
  transition:
    border-color 0.2s,
    box-shadow 0.2s,
    transform 0.2s;

  > svg {
    flex-shrink: 0;
    color: ${GOLD_DARK};
  }

  span {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  strong {
    font-size: 0.98rem;
    font-weight: 600;
  }

  small {
    font-size: 0.8rem;
    color: rgba(30, 22, 12, 0.55);
  }

  &:hover,
  &:focus-visible {
    border-color: ${GOLD};
    box-shadow: 0 6px 20px rgba(163, 122, 44, 0.15);
    transform: translateY(-1px);
    outline: none;
  }
`;

const LinkRow = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1.2rem;
`;

const LinkField = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0.65rem 0.8rem;
  border-radius: 10px;
  border: 1px solid rgba(30, 22, 12, 0.12);
  background: rgba(255, 255, 255, 0.7);
  color: rgba(30, 22, 12, 0.7);
  font-size: 0.8rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const CopyBtn = styled.button<{ $copied: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0 0.95rem;
  border-radius: 10px;
  border: none;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  color: #fff;
  background: ${({ $copied }) => ($copied ? '#3f8f5a' : INK)};
  transition: background 0.2s;
`;

const Hint = styled.p`
  margin: 0.9rem 0 0;
  font-size: 0.78rem;
  line-height: 1.5;
  color: rgba(30, 22, 12, 0.5);
`;
