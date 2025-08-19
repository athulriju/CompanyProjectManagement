# project_name/celery.py

import os
from celery import Celery

# Set default settings module for Celery
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")

app = Celery("backend")

# Load task modules from all registered Django app configs.
app.config_from_object("django.conf:settings", namespace="CELERY")

# Autodiscover tasks from installed apps
app.autodiscover_tasks()


from celery.schedules import crontab

app.conf.beat_schedule = {
    "check-deadlines-every-day": {
        "task": "myapp.tasks.check_project_deadlines",
        "schedule": crontab(hour=0, minute=0),  # Runs every day at midnight
    },
}