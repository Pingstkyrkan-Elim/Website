from django.db import migrations, models

# YouTube video seeded by 0014. It no longer exists on YouTube, so the Alpha
# page showed "Video unavailable". Replace it with ALPHA Sverige's trailer.
BROKEN_VIDEO_ID = "HTCwMn6LKCI"
ALPHA_VIDEO_URL = "https://www.youtube.com/watch?v=1ibPKfQhOwI"


def replace_broken_video(apps, schema_editor):
    AlphaProgram = apps.get_model("core", "AlphaProgram")
    AlphaProgram.objects.filter(video_url__contains=BROKEN_VIDEO_ID).update(
        video_url=ALPHA_VIDEO_URL
    )


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0023_seed_team_photos"),
    ]

    operations = [
        migrations.AlterField(
            model_name="alphaprogram",
            name="video_url",
            field=models.URLField(
                blank=True,
                default=ALPHA_VIDEO_URL,
                help_text="YouTube- eller Vimeo-länk, t.ex. https://www.youtube.com/watch?v=…",
            ),
        ),
        # Not reversible on purpose: restoring a dead video link helps no one.
        migrations.RunPython(replace_broken_video, migrations.RunPython.noop),
    ]
