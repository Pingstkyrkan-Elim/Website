"""iCalendar (RFC 5545) feed of the church's public events.

People subscribe to it from iPhone/Mac Calendar, Google Calendar or Outlook;
their calendar app re-fetches it periodically, so changes made in the portal
show up on their phones without them doing anything.
"""

import datetime

from django.utils import timezone

from .models import Event

TZID = "Europe/Stockholm"
CALENDAR_NAME = "Pingstkyrkan Elim"
# Fixed (not the request host) so each event keeps the same UID if the site
# moves to another domain: calendar apps then update events in place
# instead of showing duplicates.
UID_DOMAIN = "pingstkyrkan-elim-trelleborg"
DEFAULT_DURATION = datetime.timedelta(minutes=90)
# Past one-time events kept in the feed, so recent history stays visible.
HISTORY = datetime.timedelta(days=90)

# Event.recurrence_day: 0=Monday … 6=Sunday
BYDAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]

# Central European time with EU daylight saving rules. Needed by Outlook;
# Apple and Google also accept it.
VTIMEZONE = [
    "BEGIN:VTIMEZONE",
    f"TZID:{TZID}",
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
]


def escape(text):
    """Escape a TEXT value (RFC 5545 §3.3.11)."""
    return (
        (text or "")
        .replace("\\", "\\\\")
        .replace(";", "\\;")
        .replace(",", "\\,")
        .replace("\r\n", "\\n")
        .replace("\n", "\\n")
    )


def fold(line):
    """Fold lines longer than 75 octets without splitting UTF-8 characters."""
    out, current = [], ""
    for char in line:
        limit = 75 if not out else 74  # continuation lines start with a space
        if len((current + char).encode("utf-8")) > limit:
            out.append(current)
            current = char
        else:
            current += char
    out.append(current)
    return "\r\n ".join(out)


def utc_stamp(value):
    return value.astimezone(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def local_stamp(value):
    return value.strftime("%Y%m%dT%H%M%S")


def first_weekday_on_or_after(day, weekday):
    return day + datetime.timedelta(days=(weekday - day.weekday()) % 7)


def stockholm():
    from zoneinfo import ZoneInfo

    return ZoneInfo(TZID)


def description_for(event):
    parts = [event.description.strip()] if event.description else []
    extras = []
    if event.has_sunday_school:
        extras.append("Söndagsskola under gudstjänsten.")
    if event.has_communion:
        extras.append("Nattvard.")
    if event.registration_required:
        extras.append("Anmälan krävs. " + (event.registration_info or "").strip())
    if event.contact_person:
        extras.append(f"Kontakt: {event.contact_person}")
    return "\n\n".join(p for p in parts + extras if p)


def vevent_lines(event, now):
    """VEVENT lines for one event, or [] if it should not be in the feed."""
    lines = [
        "BEGIN:VEVENT",
        f"UID:event-{event.pk}@{UID_DOMAIN}",
        f"DTSTAMP:{utc_stamp(now)}",
        f"LAST-MODIFIED:{utc_stamp(event.updated_at)}",
        f"SUMMARY:{escape(event.title)}",
    ]

    if event.is_recurring:
        if event.recurrence_day is None or event.recurrence_time is None:
            return []
        if event.is_suspended and event.suspended_until is None:
            return []  # paused until further notice
        tz = stockholm()
        first_day = event.start_date.astimezone(tz).date()
        if event.is_suspended:
            first_day = max(first_day, event.suspended_until)
        first_day = first_weekday_on_or_after(first_day, event.recurrence_day)
        start = datetime.datetime.combine(first_day, event.recurrence_time)
        minutes = event.recurrence_duration_minutes
        end = start + (
            datetime.timedelta(minutes=minutes) if minutes else DEFAULT_DURATION
        )
        lines += [
            f"DTSTART;TZID={TZID}:{local_stamp(start)}",
            f"DTEND;TZID={TZID}:{local_stamp(end)}",
            f"RRULE:FREQ=WEEKLY;BYDAY={BYDAY[event.recurrence_day]}",
        ]
    else:
        end = event.end_date
        if end is None or end <= event.start_date:
            end = event.start_date + DEFAULT_DURATION
        if end < now - HISTORY:
            return []
        lines += [
            f"DTSTART:{utc_stamp(event.start_date)}",
            f"DTEND:{utc_stamp(end)}",
        ]

    if event.location:
        lines.append(f"LOCATION:{escape(event.location)}")
    description = description_for(event)
    if description:
        lines.append(f"DESCRIPTION:{escape(description)}")
    lines.append("END:VEVENT")
    return lines


def build_calendar(events=None, now=None):
    now = now or timezone.now()
    if events is None:
        events = Event.objects.filter(is_active=True).order_by("start_date")

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Pingstkyrkan Elim Trelleborg//Evenemang//SV",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        f"X-WR-CALNAME:{CALENDAR_NAME}",
        f"X-WR-TIMEZONE:{TZID}",
        "X-WR-CALDESC:Gudstjänster och evenemang i Pingstkyrkan Elim\\, Trelleborg",
        "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
        "X-PUBLISHED-TTL:PT6H",
        *VTIMEZONE,
    ]
    for event in events:
        lines += vevent_lines(event, now)
    lines.append("END:VCALENDAR")
    return "\r\n".join(fold(line) for line in lines) + "\r\n"
