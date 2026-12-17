import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from 'react-query';
import { useLocation } from 'react-router-dom';
import { getChurchInfo } from '../../services/api';
import {
  FooterWrapper,
  Backdrop,
  Wordmark,
  Container,
  CtaBand,
  CtaEyebrow,
  CtaTitle,
  CtaText,
  CtaActions,
  PrimaryAction,
  SecondaryAction,
  FooterGrid,
  FooterBrand,
  BrandName,
  BrandTagline,
  SocialLinks,
  SocialLink,
  FooterSection,
  SectionLabel,
  ContactInfo,
  ContactLink,
  ServiceRows,
  ServiceRow,
  ServiceDay,
  ServiceTime,
  DonationRows,
  DonationRow,
  DonationLabel,
  DonationValue,
  CopyButton,
  DonationNote,
  BottomBar,
  Copyright,
  BottomRight,
  LocationNote,
  BackToTop,
} from './Footer.styles';

// Fallbacks used until (or if) the church info API answers.
const FALLBACK = {
  street: 'Engelbrektsgatan 68',
  postalCode: '231 34',
  city: 'Trelleborg',
  phone: '0761-68 64 34',
  email: 'pingstkyrkan.trelleborg@gmail.com',
  swish: '123 494 42 11',
  bankgiro: '591-7703',
  note: 'Märk med "gåva"',
  sundayService: '11:00',
};

/** Pages where the welcome band ("Fira gudstjänst med oss") is shown. */
export const CTA_PATHS = ['/', '/contact'];

export const mapsUrl = (address: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address
  )}`;

/** "0761-68 64 34" -> "tel:0761686434" */
export const telHref = (phone: string): string =>
  `tel:${phone.replace(/[^\d+]/g, '')}`;

// ── Small icons ───────────────────────────────────────────────────────────────

const svgProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const PinIcon = () => (
  <svg {...svgProps}>
    <path d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z' />
    <circle cx='12' cy='10' r='3' />
  </svg>
);

const PhoneIcon = () => (
  <svg {...svgProps}>
    <path d='M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z' />
  </svg>
);

const MailIcon = () => (
  <svg {...svgProps}>
    <rect x='2' y='4' width='20' height='16' rx='2' />
    <path d='m22 7-10 6L2 7' />
  </svg>
);

const ArrowIcon = () => (
  <svg {...svgProps} width={15} height={15}>
    <path d='M5 12h14M13 6l6 6-6 6' />
  </svg>
);

const CopyIcon = () => (
  <svg {...svgProps} width={13} height={13}>
    <rect x='9' y='9' width='13' height='13' rx='2' />
    <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
  </svg>
);

const CheckIcon = () => (
  <svg {...svgProps} width={13} height={13}>
    <path d='M20 6 9 17l-5-5' />
  </svg>
);

const ArrowUpIcon = () => (
  <svg {...svgProps} width={14} height={14}>
    <path d='M12 19V5M5 12l7-7 7 7' />
  </svg>
);

const ParkingIcon = () => (
  <svg {...svgProps} width={14} height={14}>
    <rect x='3' y='3' width='18' height='18' rx='3' />
    <path d='M9 17V7h4a3 3 0 0 1 0 6H9' />
  </svg>
);

// ── Copy-to-clipboard for Swish / Bankgiro ────────────────────────────────────

/** Legacy copy for browsers that block the async Clipboard API. */
const execCopy = (text: string): boolean => {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
};

export const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return execCopy(text);
  }
};

const Copyable: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const valueRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    if (await copyText(value.replace(/\s/g, ''))) {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } else if (valueRef.current) {
      // Copying is blocked: select the number so it can be copied by hand.
      const range = document.createRange();
      range.selectNodeContents(valueRef.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  };

  return (
    <DonationRow>
      <div>
        <DonationLabel>{label}</DonationLabel>
        <DonationValue ref={valueRef}>{value}</DonationValue>
      </div>
      <CopyButton
        type='button'
        $copied={copied}
        onClick={copy}
        aria-label={`Kopiera ${label}-nummer`}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span aria-live='polite'>{copied ? 'Kopierat' : 'Kopiera'}</span>
      </CopyButton>
    </DonationRow>
  );
};

// ── Footer ────────────────────────────────────────────────────────────────────

const Footer: React.FC = () => {
  const { pathname } = useLocation();
  const showCta = CTA_PATHS.includes(pathname.replace(/\/+$/, '') || '/');
  const { data: churchInfo } = useQuery({
    queryKey: ['churchInfo'],
    queryFn: getChurchInfo,
  });

  const street = churchInfo?.address.street ?? FALLBACK.street;
  const postalCode = churchInfo?.address.postal_code ?? FALLBACK.postalCode;
  const city = churchInfo?.address.city ?? FALLBACK.city;
  const phone = churchInfo?.contact.phone ?? FALLBACK.phone;
  const email = churchInfo?.contact.email ?? FALLBACK.email;
  const sundayService =
    churchInfo?.service_times?.sunday_service ?? FALLBACK.sundayService;
  const mapLink = mapsUrl(`Pingstkyrkan Elim, ${street}, ${city}`);

  const scrollToTop = () => {
    const reduce = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <FooterWrapper>
      <Backdrop aria-hidden='true' />
      <Wordmark aria-hidden='true'>ELIM</Wordmark>

      <Container>
        {/* ── Welcome band ── */}
        {showCta && (
          <CtaBand>
            <div>
              <CtaEyebrow>Välkommen</CtaEyebrow>
              <CtaTitle>
                Fira gudstjänst <em>med oss</em>
              </CtaTitle>
              <CtaText>
                Varje söndag kl {sundayService} i Pingstkyrkan Elim, {city}.
              </CtaText>
            </div>
            <CtaActions>
              <PrimaryAction
                href={mapLink}
                target='_blank'
                rel='noopener noreferrer'
              >
                Hitta hit <ArrowIcon />
              </PrimaryAction>
              <SecondaryAction to='/contact'>Kontakta oss</SecondaryAction>
            </CtaActions>
          </CtaBand>
        )}

        <FooterGrid>
          {/* ── Brand ── */}
          <FooterBrand>
            <BrandName>Pingstkyrkan Elim</BrandName>
            <BrandTagline>
              En pingstkyrka i Trelleborg med passion för att göra Jesus känd,
              trodd och efterföljd.
            </BrandTagline>
            <SocialLinks>
              <SocialLink href='#' aria-label='Facebook'>
                <svg className='icon' viewBox='0 0 24 24' aria-hidden='true'>
                  <path d='M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' />
                </svg>
              </SocialLink>
              <SocialLink href='#' aria-label='Instagram'>
                <svg className='icon' viewBox='0 0 24 24' aria-hidden='true'>
                  <path d='M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z' />
                </svg>
              </SocialLink>
            </SocialLinks>
          </FooterBrand>

          {/* ── Contact ── */}
          <FooterSection>
            <SectionLabel>Kontakt</SectionLabel>
            <ContactInfo>
              <li>
                <ContactLink
                  href={mapLink}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <PinIcon />
                  <span>
                    {street}
                    <br />
                    {postalCode} {city}
                  </span>
                </ContactLink>
              </li>
              <li>
                <ContactLink href={telHref(phone)}>
                  <PhoneIcon />
                  <span>{phone}</span>
                </ContactLink>
              </li>
              <li>
                <ContactLink href={`mailto:${email}`}>
                  <MailIcon />
                  <span>{email}</span>
                </ContactLink>
              </li>
            </ContactInfo>
          </FooterSection>

          {/* ── Services ── */}
          <FooterSection>
            <SectionLabel>Gudstjänster</SectionLabel>
            <ServiceRows>
              <ServiceRow>
                <ServiceDay>Söndagar</ServiceDay>
                <ServiceTime>{sundayService}</ServiceTime>
              </ServiceRow>
              <ServiceRow>
                <ServiceDay>Söndagsskola</ServiceDay>
                <ServiceTime>Under gudstjänsten</ServiceTime>
              </ServiceRow>
            </ServiceRows>
          </FooterSection>

          {/* ── Donations ── */}
          <FooterSection>
            <SectionLabel>Ge en gåva</SectionLabel>
            <DonationRows>
              <Copyable
                label='Swish'
                value={churchInfo?.donation_info?.swish ?? FALLBACK.swish}
              />
              <Copyable
                label='Bankgiro'
                value={churchInfo?.donation_info?.bankgiro ?? FALLBACK.bankgiro}
              />
              <DonationNote>
                {churchInfo?.donation_info?.note ?? FALLBACK.note}
              </DonationNote>
            </DonationRows>
          </FooterSection>
        </FooterGrid>

        <BottomBar>
          <Copyright>
            © {new Date().getFullYear()} Pingstkyrkan Elim — En del av{' '}
            <a
              href='https://pingst.se'
              target='_blank'
              rel='noopener noreferrer'
            >
              Pingst Sverige
            </a>
          </Copyright>
          <BottomRight>
            <LocationNote>
              <ParkingIcon /> Fri parkering mellan kyrkan och Coop
            </LocationNote>
            <BackToTop type='button' onClick={scrollToTop}>
              <ArrowUpIcon /> Till toppen
            </BackToTop>
          </BottomRight>
        </BottomBar>
      </Container>
    </FooterWrapper>
  );
};

export default Footer;
