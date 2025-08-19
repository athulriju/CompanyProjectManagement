# myapp/tasks.py

from celery import shared_task
from django.utils.timezone import now
from .models import Project, Notification

@shared_task
def check_project_deadlines():
    """
    Checks if any project deadline has passed and creates a notification.
    """
    overdue_projects = Project.objects.filter(deadline__lt=now().date(), status__in=["Pending", "Ongoing"])

    for project in overdue_projects:
       
        Notification.objects.create(
        recipient_id=1,
        message=f"Deadline for project '{project.project_name}' has passed!",
    )

    return f"{overdue_projects.count()} notifications added."
