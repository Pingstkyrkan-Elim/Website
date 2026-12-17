from django.db import migrations


def copy_team_photos(apps, schema_editor):
    # 0018 seeds team members pointing at team/*.jpg in MEDIA_ROOT, but media/
    # is not in git. Copy the shipped photos there if they are missing.
    from apps.core.seeding import copy_seed_media

    copy_seed_media()


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0022_preteens_news"),
    ]

    operations = [
        # Reversing leaves the files in place: they may be in use or replaced.
        migrations.RunPython(copy_team_photos, migrations.RunPython.noop),
    ]
