from datetime import date

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Announcement, Contact, Event, NewsPost, Program, Service

User = get_user_model()


def make_user(email="core@elim.se", password="Sekret123!"):
    return User.objects.create_user(
        email=email,
        username=email,
        first_name="Test",
        last_name="User",
        password=password,
    )


def auth_client(user):
    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {str(refresh.access_token)}")
    return client


# ── Health check ──────────────────────────────────────────────────────────────


class HealthCheckTest(TestCase):

    def test_health_returns_ok(self):
        resp = self.client.get("/api/health/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json(), {"status": "ok"})


# ── Church info ───────────────────────────────────────────────────────────────


class ChurchInfoTest(TestCase):

    def test_church_info_public(self):
        resp = self.client.get(reverse("church-info"))
        self.assertNotEqual(resp.status_code, status.HTTP_404_NOT_FOUND)
        self.assertNotEqual(resp.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)


# ── Announcements ─────────────────────────────────────────────────────────────


class AnnouncementPublicTest(TestCase):

    def setUp(self):
        Announcement.objects.create(
            title="Test Announcement",
            description="Announcement body",
            date=date.today(),
            is_active=True,
        )

    def test_list_announcements_is_public(self):
        resp = self.client.get(reverse("announcement-list"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_announcements_returns_list(self):
        resp = self.client.get(reverse("announcement-list"))
        data = resp.json()
        self.assertTrue(isinstance(data, (list, dict)))


# ── Services ──────────────────────────────────────────────────────────────────


class ServicePublicTest(TestCase):

    def setUp(self):
        Service.objects.create(
            title="Sunday Service",
            description="Weekly gathering",
            date_time=timezone.now(),
            is_active=True,
        )

    def test_services_list_public(self):
        resp = self.client.get(reverse("service-list"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_upcoming_services_public(self):
        resp = self.client.get(reverse("upcoming-services"))
        self.assertIn(
            resp.status_code, [status.HTTP_200_OK, status.HTTP_204_NO_CONTENT]
        )


# ── News ──────────────────────────────────────────────────────────────────────


class NewsPublicTest(TestCase):

    def setUp(self):
        self.user = make_user()
        NewsPost.objects.create(
            title="Church News",
            content="Some news content",
            author=self.user,
            is_published=True,
        )

    def test_news_list_public(self):
        resp = self.client.get(reverse("news-list"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_latest_news_public(self):
        resp = self.client.get(reverse("latest-news"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)


# ── Events ────────────────────────────────────────────────────────────────────


class EventPublicTest(TestCase):

    def setUp(self):
        self.event = Event.objects.create(
            title="Summer Festival",
            description="Annual summer event",
            start_date=timezone.now(),
            location="Elim Church",
            is_active=True,
        )

    def test_events_list_public(self):
        resp = self.client.get(reverse("event-list"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_event_detail_public(self):
        resp = self.client.get(reverse("event-detail", kwargs={"pk": self.event.pk}))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.json()["title"], "Summer Festival")


# ── Programs ──────────────────────────────────────────────────────────────────


class ProgramPublicTest(TestCase):

    def setUp(self):
        Program.objects.create(
            name="Alpha Course",
            type="alpha",
            description="Introduction course",
            schedule="Fridays 19:00",
            location="Elim Church",
            is_active=True,
        )

    def test_programs_list_public(self):
        resp = self.client.get(reverse("program-list"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)


# ── Contact form ──────────────────────────────────────────────────────────────


class ContactTest(TestCase):

    def test_contact_create(self):
        url = reverse("contact-create")
        data = {
            "name": "Anna Svensson",
            "email": "anna@example.com",
            "subject": "Question",
            "message": "Hello, I have a question about the Alpha course.",
        }
        resp = self.client.post(url, data, format="json")
        self.assertIn(resp.status_code, [status.HTTP_201_CREATED, status.HTTP_200_OK])
        self.assertTrue(Contact.objects.filter(email="anna@example.com").exists())

    def test_contact_requires_fields(self):
        url = reverse("contact-create")
        resp = self.client.post(url, {}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)


# ── Portal auth required ──────────────────────────────────────────────────────


class PortalAuthRequiredTest(TestCase):

    def test_portal_announcements_requires_auth(self):
        resp = self.client.get(reverse("portal-announcement-list"))
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_portal_events_requires_auth(self):
        resp = self.client.get(reverse("portal-event-list"))
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_portal_alpha_program_requires_auth(self):
        resp = self.client.get(reverse("portal-alpha-program"))
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)


# ── Portal authenticated access ───────────────────────────────────────────────


class PortalAuthenticatedTest(TestCase):

    def setUp(self):
        self.user = make_user()
        self.client = auth_client(self.user)

    def test_portal_announcements_authenticated(self):
        resp = self.client.get(reverse("portal-announcement-list"))
        # Group check may return 403, but not 401
        self.assertNotEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_portal_events_authenticated(self):
        resp = self.client.get(reverse("portal-event-list"))
        self.assertNotEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)


class SeedMediaTest(TestCase):
    """Team photos referenced by the 0018 seed must be copied into MEDIA_ROOT."""

    def setUp(self):
        import tempfile

        from django.core.files.storage import FileSystemStorage

        self.tmp = tempfile.TemporaryDirectory()
        self.storage = FileSystemStorage(location=self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def test_copies_team_photos(self):
        from .seeding import copy_seed_media

        copied = copy_seed_media(storage=self.storage)

        for name in ("team/pastors.jpg", "team/tilda.jpg", "team/board.jpg"):
            self.assertIn(name, copied)
            self.assertTrue(self.storage.exists(name))
            self.assertGreater(self.storage.size(name), 0)

    def test_does_not_overwrite_existing_photos(self):
        from django.core.files.base import ContentFile

        from .seeding import copy_seed_media

        self.storage.save("team/pastors.jpg", ContentFile(b"uploaded via admin"))

        copied = copy_seed_media(storage=self.storage)

        self.assertNotIn("team/pastors.jpg", copied)
        with self.storage.open("team/pastors.jpg") as fh:
            self.assertEqual(fh.read(), b"uploaded via admin")

    def test_is_idempotent(self):
        from .seeding import copy_seed_media

        copy_seed_media(storage=self.storage)
        self.assertEqual(copy_seed_media(storage=self.storage), [])

    def test_seeded_team_members_point_at_shipped_photos(self):
        from .models import TeamMember
        from .seeding import SEED_MEDIA_DIR

        for member in TeamMember.objects.exclude(photo=""):
            self.assertTrue(
                (SEED_MEDIA_DIR / member.photo.name).is_file(),
                f"{member.name}: {member.photo.name} is not in seed_media/",
            )


class AlphaVideoTest(TestCase):
    """The Alpha page video must be an embeddable YouTube/Vimeo link."""

    def setUp(self):
        from django.contrib.auth.models import Group

        self.user = make_user(email="alpha@elim.se")
        self.user.groups.add(Group.objects.get_or_create(name="alpha")[0])
        self.client = auth_client(self.user)
        self.url = reverse("portal-alpha-program")

    ALPHA_VIDEO = "https://www.youtube.com/watch?v=1ibPKfQhOwI"

    def test_public_page_shows_alpha_sverige_trailer(self):
        resp = APIClient().get(reverse("alpha-program"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data["video_url"], self.ALPHA_VIDEO)

    def test_migration_replaces_dead_video(self):
        from importlib import import_module

        from django.apps import apps as django_apps

        from .models import AlphaProgram

        migration = import_module(
            "apps.core.migrations.0024_alpha_video_url_replace_broken"
        )
        program = AlphaProgram.objects.first() or AlphaProgram.objects.create()
        program.video_url = "https://www.youtube.com/embed/HTCwMn6LKCI?rel=0"
        program.save()

        migration.replace_broken_video(django_apps, None)

        program.refresh_from_db()
        self.assertEqual(program.video_url, self.ALPHA_VIDEO)

    def test_accepts_youtube_watch_link(self):
        link = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        resp = self.client.patch(self.url, {"video_url": link}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data["video_url"], link)

    def test_accepts_empty_link_to_hide_video(self):
        resp = self.client.patch(self.url, {"video_url": ""}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_rejects_non_video_link(self):
        resp = self.client.patch(
            self.url, {"video_url": "https://example.com/film"}, format="json"
        )
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("video_url", resp.data)

    def test_requires_alpha_group(self):
        other = auth_client(make_user(email="other@elim.se"))
        resp = other.patch(
            self.url,
            {"video_url": "https://youtu.be/dQw4w9WgXcQ"},
            format="json",
        )
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)


class TeamPastorTest(TestCase):
    """The seeded pastor is Samir Clementsson, shown in the 'pastorer' section."""

    def test_public_team_shows_current_pastor(self):
        response = APIClient().get("/api/v1/team/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        members = data["results"] if isinstance(data, dict) else data
        pastors = [m for m in members if m["section"] == "pastorer"]
        self.assertEqual([m["name"] for m in pastors], ["Samir Clementsson"])
        self.assertNotIn("Eriksson", str(members))

    def test_migration_replaces_old_pastor(self):
        from importlib import import_module

        from django.apps import apps as django_apps

        from .models import TeamMember

        TeamMember.objects.filter(section="pastorer").update(
            name="Thomas & Ingrid Eriksson", bio="Gammal text", section="pastor"
        )
        module = import_module("apps.core.migrations.0025_update_pastor")
        module.update_pastor(django_apps, None)

        pastor = TeamMember.objects.get(role="pastor")
        self.assertEqual(pastor.name, "Samir Clementsson")
        self.assertEqual(pastor.section, "pastorer")
        self.assertTrue(pastor.bio.startswith("Samir Clementsson leder"))


# ── Pre-Teens events ──────────────────────────────────────────────────────────


class PreTeensEventsTest(TestCase):
    def setUp(self):
        from datetime import timedelta

        from .models import PreTeensContent

        now = timezone.now()
        self.past = PreTeensContent.objects.create(
            event_name="Förra månaden", event_datetime=now - timedelta(days=30)
        )
        self.later = PreTeensContent.objects.create(
            event_name="Sleep Over", event_datetime=now + timedelta(days=40)
        )
        self.soon = PreTeensContent.objects.create(
            event_name="Pizzakväll", event_datetime=now + timedelta(days=5)
        )

    def test_lists_all_upcoming_events_soonest_first(self):
        resp = self.client.get(reverse("preteens-events"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        names = [e["event_name"] for e in resp.json()]
        self.assertEqual(names, ["Pizzakväll", "Sleep Over"])

    def test_event_created_in_portal_is_listed_publicly(self):
        user = make_user()
        from django.contrib.auth.models import Group

        user.groups.add(Group.objects.get_or_create(name="pre-teens")[0])
        resp = auth_client(user).post(
            "/api/v1/portal/pre-teens/",
            {"event_name": "Bowling", "event_datetime": "2099-03-01T16:30:00Z"},
        )
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        names = [
            e["event_name"] for e in self.client.get("/api/v1/pre-teens/events/").json()
        ]
        self.assertIn("Bowling", names)

    def test_countdown_still_returns_the_next_event(self):
        resp = self.client.get(reverse("preteens-content"))
        self.assertEqual(resp.json()["event_name"], "Pizzakväll")


# ── iCal feed ─────────────────────────────────────────────────────────────────


class EventsICalTest(TestCase):
    def setUp(self):
        from datetime import time, timedelta

        from .models import Event

        now = timezone.now()
        self.weekly = Event.objects.create(
            title="Kraftkällan",
            description="Bön, sång; gemenskap",
            start_date=now - timedelta(days=30),
            location="Pingstkyrkan Elim",
            is_recurring=True,
            recurrence_day=1,  # Tuesday
            recurrence_time=time(19, 0),
            recurrence_duration_minutes=60,
        )
        self.one_off = Event.objects.create(
            title="Församlingsdag",
            description="Grillfest",
            start_date=now + timedelta(days=4),
            location="Kyrkan",
            has_communion=True,
        )
        Event.objects.create(
            title="Inaktiv",
            description="x",
            start_date=now + timedelta(days=2),
            location="x",
            is_active=False,
        )
        Event.objects.create(
            title="Pausad",
            description="x",
            start_date=now,
            location="x",
            is_recurring=True,
            recurrence_day=2,
            recurrence_time=time(14, 0),
            is_suspended=True,
        )
        Event.objects.create(
            title="Gammalt",
            description="x",
            start_date=now - timedelta(days=200),
            location="x",
        )

    def get(self, **headers):
        return self.client.get("/api/v1/events/calendar.ics", **headers)

    def test_is_a_public_calendar(self):
        resp = self.get()
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp["Content-Type"].startswith("text/calendar"))
        body = resp.content.decode()
        self.assertTrue(body.startswith("BEGIN:VCALENDAR\r\n"))
        self.assertTrue(body.endswith("END:VCALENDAR\r\n"))
        self.assertIn("X-WR-CALNAME:Pingstkyrkan Elim", body)
        self.assertIn("BEGIN:VTIMEZONE", body)

    def test_calendar_apps_accept_header_is_not_rejected(self):
        resp = self.get(HTTP_ACCEPT="text/calendar")
        self.assertEqual(resp.status_code, 200)

    def test_weekly_event_repeats_in_swedish_time(self):
        body = self.get().content.decode()
        self.assertIn("SUMMARY:Kraftkällan", body)
        self.assertIn("RRULE:FREQ=WEEKLY;BYDAY=TU", body)
        self.assertRegex(body, r"DTSTART;TZID=Europe/Stockholm:\d{8}T190000")
        self.assertRegex(body, r"DTEND;TZID=Europe/Stockholm:\d{8}T200000")
        self.assertIn(r"DESCRIPTION:Bön\, sång\; gemenskap", body)

    def test_one_off_event_in_utc_with_default_length(self):
        from apps.core.ical import utc_stamp

        body = self.get().content.decode()
        self.assertIn(f"DTSTART:{utc_stamp(self.one_off.start_date)}", body)
        self.assertIn("Nattvard.", body)

    def test_skips_inactive_paused_and_old_events(self):
        body = self.get().content.decode()
        for title in ("Inaktiv", "Pausad", "Gammalt"):
            self.assertNotIn(f"SUMMARY:{title}", body)

    def test_long_lines_are_folded(self):
        from apps.core.ical import fold

        folded = fold("DESCRIPTION:" + "å" * 100)
        for line in folded.split("\r\n"):
            self.assertLessEqual(len(line.encode("utf-8")), 75)
        self.assertEqual(folded.replace("\r\n ", ""), "DESCRIPTION:" + "å" * 100)

    def test_uid_is_stable_across_domains(self):
        a = self.client.get("/api/v1/events/calendar.ics", HTTP_HOST="localhost")
        b = self.client.get("/api/v1/events/calendar.ics", HTTP_HOST="127.0.0.1")
        uid = f"UID:event-{self.weekly.pk}@pingstkyrkan-elim-trelleborg"
        self.assertIn(uid, a.content.decode())
        self.assertIn(uid, b.content.decode())
