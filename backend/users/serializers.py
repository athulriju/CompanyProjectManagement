from rest_framework import serializers
from .models import Client,Employee,Role,Quotation
from django.contrib.auth.models import User


class UserSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = User
        fields = '__all__'
        extra_kwargs = {"password": {"write_only": True}}

class ClientSerializer(serializers.ModelSerializer):
    user=UserSerializer()
    profile_picture = serializers.ImageField(required=False)
    class Meta:
        model = Client
        fields = '__all__'
        extra_kwargs = {"password": {"write_only": True}}
    def get_profile_picture(self, obj):
        request = self.context.get('request')
        if obj.profile_picture:
            return request.build_absolute_uri(obj.profile_picture.url)
        return None
class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = '__all__'


class EmployeeSerializer(serializers.ModelSerializer):
    user=UserSerializer()
    emp_role=RoleSerializer()
    profile_picture = serializers.ImageField(required=False)
    first_name = serializers.CharField(source="user.first_name", read_only=True)

    class Meta:
        model = Employee
        fields = '__all__'
        extra_kwargs = {"password": {"write_only": True}}
    def get_profile_picture(self, obj):
        request = self.context.get('request')
        if obj.profile_picture:
            return request.build_absolute_uri(obj.profile_picture.url)
        return None

class QuotationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quotation
        fields = '__all__'


from rest_framework import serializers
from .models import Team,ProgressUpdate

class TeamSerializer(serializers.ModelSerializer):
    team_lead = EmployeeSerializer()
    members = EmployeeSerializer(many=True)
    class Meta:
        model = Team
        fields = "__all__"

from rest_framework import serializers
from .models import Project

class ProjectSerializer(serializers.ModelSerializer):
    client = ClientSerializer()
    team=TeamSerializer()

    class Meta:
        model = Project
        fields = "__all__"

from rest_framework import serializers
from .models import Module,Notification



class ProgressUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgressUpdate
        fields = "__all__"


from rest_framework import serializers
from datetime import datetime



class ModuleSerializer(serializers.ModelSerializer):
    project=ProjectSerializer()
    progress_updates = ProgressUpdateSerializer(many=True, read_only=True)  # Include progress history
    assigned_to=EmployeeSerializer()
    deadline = serializers.SerializerMethodField()
    def get_deadline(self, obj):
        if obj.deadline:
            return datetime.combine(obj.deadline, datetime.min.time())  # Convert date to datetime
        return None
    class Meta:
        model = Module
        fields = "__all__"

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = "__all__"


from rest_framework import serializers
from .models import ChatMessage

class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    receiver_name = serializers.CharField(source="receiver.name", read_only=True)

    class Meta:
        model = ChatMessage
        fields = ["id", "sender", "receiver", "message", "timestamp", "sender_name", "receiver_name"]

