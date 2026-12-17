from django.db import migrations

OLD_PASTOR_NAME = "Thomas & Ingrid Eriksson"

PASTOR = {
    "name": "Samir Clementsson",
    "section": "pastorer",
    "role_title": "Pastor & föreståndare",
    "bio": (
        "Samir Clementsson leder Pingstkyrkan Elim i Trelleborg. "
        "Med ett hjärta för Guds folk och en vision för ett levande och öppet samfund, "
        "har han under många år byggt upp en gemenskap präglad av kärlek, tillhörighet "
        "och tro. Hans ledarskap präglas av värme, ärlighet och en "
        "djup övertygelse om att varje människa bär på ett unikt värde."
    ),
}


def update_pastor(apps, schema_editor):
    """Replace the outdated seeded pastor on databases seeded before the change."""
    TeamMember = apps.get_model("core", "TeamMember")
    TeamMember.objects.filter(name=OLD_PASTOR_NAME).update(**PASTOR)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0024_alpha_video_url_replace_broken"),
    ]

    operations = [
        migrations.RunPython(update_pastor, migrations.RunPython.noop),
    ]
