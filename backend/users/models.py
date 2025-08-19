from django.db import models
from django.contrib.auth.models import User

from django.utils.timezone import now

class Role(models.Model):
    role_id = models.AutoField(primary_key=True)  
    role_name = models.CharField(max_length=255)
    class Meta:
        db_table = "role"

class Client(models.Model):
    client_id = models.AutoField(primary_key=True)  # Auto-incrementing client ID
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="client_profile")
    phone_number = models.CharField(max_length=15,default='')
    company_name = models.CharField(max_length=255)
    address = models.TextField()
    profile_picture = models.ImageField(upload_to="profile_pictures/", null=True, blank=True)
    is_approved = models.BooleanField(default=False)

    class Meta:
        db_table = "client"

class Employee(models.Model):
    emp_id = models.AutoField(primary_key=True)  # Auto-incrementing client ID
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="employee_profile")
    phone_number = models.CharField(max_length=15,default='')
    emp_role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name="employee_role")
    address = models.TextField()
    profile_picture = models.ImageField(upload_to="profile_pictures/", null=True, blank=True)
    is_approved = models.BooleanField(default=False)

    class Meta:
        db_table = "employee"




class Quotation(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Approved", "Approved"),
        ("Rejected", "Rejected"),
    ]

    client = models.ForeignKey(Client, on_delete=models.CASCADE)  # Assuming Client is the client
    project_name = models.CharField(max_length=255)
    description = models.TextField()
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    deadline = models.DateField()
    document = models.FileField(upload_to="quotation_docs/", null=True, blank=True)
    timestamp = models.DateTimeField(default=now)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Pending")

    class Meta:
        db_table = "quotation"

class Team(models.Model):
    team_id = models.AutoField(primary_key=True)
    team_name = models.CharField(max_length=255, unique=True)
    team_lead = models.ForeignKey("Employee", on_delete=models.CASCADE, related_name="teamlead")
    members = models.ManyToManyField("Employee", related_name="teams")
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "team"

  

class Project(models.Model):
    STATUS_CHOICES = [
        ("Ongoing", "Ongoing"),
        ("Completed", "Completed"),
        ("Cancelled", "Cancelled"),
    ]

    project_name = models.CharField(max_length=255)
    description = models.TextField()
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    deadline = models.DateField()
    client = models.ForeignKey(Client, on_delete=models.CASCADE)
    document = models.FileField(upload_to="project_docs/", null=True, blank=True)
    timestamp = models.DateTimeField(default=now)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Ongoing")
    team = models.ForeignKey("Team", on_delete=models.CASCADE, null=True, blank=True)
    class Meta:
        db_table = "project"


from django.db import models
from .models import Project, Employee

class Module(models.Model):
    module_id = models.AutoField(primary_key=True)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="assignments")
    module_name = models.CharField(max_length=255)
    assigned_to = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="module_assignments")
    assigned_on = models.DateTimeField(auto_now_add=True)
    document = models.FileField(upload_to="module_docs/", null=True, blank=True)
    timestamp = models.DateTimeField(default=now)
    deadline = models.DateTimeField(default=now, null=True, blank=True) 
    status = models.CharField(max_length=50, default="In Progress")
    class Meta:
        db_table = "module"


class ProgressUpdate(models.Model):
    update_id = models.AutoField(primary_key=True)
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name="progress_updates")
    progress_description = models.TextField()
    progress_percentage = models.FloatField(default=0)  # Auto-calculated
    document = models.FileField(upload_to="progress_docs/", null=True, blank=True)
    timestamp = models.DateTimeField(default=now)

    def save(self, *args, **kwargs):
   

        if self.progress_percentage == 100:
            self.progress_percentage = 100  # Directly mark as complete
        else:
            previous_updates = ProgressUpdate.objects.filter(module=self.module).count()
            self.progress_percentage = min((previous_updates + 1) * 10, 100)  # Auto-increase

        super().save(*args, **kwargs)

    class Meta:
        db_table = "progressupdate"





from django.db import models
from django.contrib.auth.models import User

class Notification(models.Model):
    recipient = models.ForeignKey(User, on_delete=models.CASCADE)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notification"


class ChatMessage(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_messages")
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name="received_messages")
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender} -> {self.receiver}: {self.message}"