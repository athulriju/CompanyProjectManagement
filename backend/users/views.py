from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.utils.decorators import method_decorator
from django.core.files.storage import default_storage
from django.core.exceptions import ObjectDoesNotExist

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import api_view ,parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.authtoken.models import Token
from rest_framework import status,generics

from django.views.decorators.csrf import csrf_exempt

from .models import (
    Client, Module, ProgressUpdate, Project, Employee, Team, Quotation, Role
)
from .serializers import (
    UserSerializer, ClientSerializer, ModuleSerializer, ProgressUpdateSerializer,
    ProjectSerializer, TeamSerializer, EmployeeSerializer, QuotationSerializer
)

globalid=globalclientid=globalemployeeid=globalrole=profileid=None






#registration and login


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])  
@csrf_exempt
def register_user(request):
    try:
        data = request.data  
        name = data.get('name')
        phone = data.get('phone_number')
        email = data.get('email')
        password = data.get('password')
        role = data.get('role')
        status = data.get('status', 'active')
        
        if not name or not phone or not email or not password:
            return JsonResponse({'success': False, 'message': 'All fields are required'}, status=400)
        
        if User.objects.filter(email=email).exists():
            return JsonResponse({'success': False, 'message': 'Email is already registered'}, status=400)

        if role == "employee":
            user = User.objects.create(
                username=email,
                first_name=name,
                email=email,
                password=password,
                is_staff=1,
                is_active=1
            )
            user.is_active = 1
            user.save()
            er=Role.objects.get(role_id=1)
            employee = Employee.objects.create(
                phone_number=phone,
                address=data.get('address', ''),
                profile_picture=request.FILES.get('profile_picture',None),
                is_approved=False,
                user=user,
                emp_role=er,
            )
            employee.save()
            Notification.objects.create(recipient_id=1,message="New employee registered")

        elif role == "client":
            user = User.objects.create(
                username=email,
                first_name=name,
                email=email,
                password=password
            )
            user.is_active = 1
            user.save()

            client = Client.objects.create(
                user=user,
                company_name=data.get('company_name', ''),
                address=data.get('address', ''),
                profile_picture=request.FILES.get('profile_picture'),
                phone_number=phone
            )
            client.save()
            Notification.objects.create(recipient_id=1,message="New client registered")

        return JsonResponse({'success': True, 'message': 'User registered successfully'})

    except Exception as e:
        return JsonResponse({'success': False, 'message': 'Error during registration', 'error': str(e)}, status=500)


@api_view(['POST'])
def login_view(request):
    global globalid,globalclientid,globalemployeeid,globalrole,profileid
    email = request.data.get('email')
    password = request.data.get('password')
    
    if not email or not password:
        return JsonResponse({"error": "Email and password are required"}, status=400)
    try:
        user = User.objects.get(username=email)
        globalid=user.id

        if user.username == email and user.password == password and user.is_active:
            token, created = Token.objects.get_or_create(user=user)
            role = ''
            if user.is_superuser:
                globalrole=role = "admin"
            elif user.is_staff == 0:
                globalrole=role = "client"
                client=Client.objects.get(user_id=globalid)
                profileid=globalclientid=client.client_id
            elif user.is_staff == 1:
                employee=Employee.objects.get(user_id=globalid)
                profileid=globalemployeeid=employee.emp_id
                globalrole="employee"
                is_team_lead = Team.objects.filter(team_lead=employee).exists()

                if is_team_lead:
                    role = "teamlead"
                else:
                    role = "employee"

                print(f"User Role: {role}")
            return Response({"message": "Login Successful", "role": role, "token": token.key}, status=200)
        else:
            return JsonResponse({"error": "Invalid credentials"}, status=400)
        
    except User.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=400)


@api_view(["GET"])
def user_profile(request):
    global globalrole,profileid,globalid
    try:
        profile_picture = None
        if globalrole=="client":
            client = Client.objects.get(client_id=profileid)  # Get client details
            profile_picture = client.profile_picture.url if client.profile_picture else None
            
        elif globalrole=="employee":
            employee = Employee.objects.get(emp_id=profileid)  # Get employee detail
            profile_picture = employee.profile_picture.url if employee.profile_picture else None
        user=User.objects.get(id=globalid)
        
    except Client.DoesNotExist:
        profile_picture = None
    except Employee.DoesNotExist:
        profile_picture = None  # Handle case where client doesn't exist

    profile_data = {
        "email": user.email,
        "profile_picture": profile_picture,
    }
    return Response(profile_data)

#-----------------------------------------------------------Client management


class ClientListView(APIView):
    def get(self, request):
        
        approved_clients = Client.objects.filter(is_approved=True,user__is_active=True)
        unapproved_clients = Client.objects.filter(is_approved=False,user__is_active=True)
        approved_serializer = ClientSerializer(approved_clients, many=True, context={"request": request})
        unapproved_serializer = ClientSerializer(unapproved_clients, many=True, context={"request": request})
        
        # Combine both approved and unapproved clients into one response
        return Response({
            'approved_clients': approved_serializer.data,
            'unapproved_clients': unapproved_serializer.data
        }, status=status.HTTP_200_OK)
class ApproveClientView(APIView):

    def post(self, request, id):
        

        try:
            
            client = Client.objects.get(client_id=id)
            client.is_approved = True
            user = User.objects.get(id=client.user_id)
            user.is_active=True
            user.save()
            client.save()
            return Response({'message': 'Client approved successfully'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'message': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

class DeactivateClientView(APIView):
    """
    View to deactivate an approved client.
    """

    def post(self, request, client_id, *args, **kwargs):
        try:
            client = get_object_or_404(Client, client_id=client_id)
            user = get_object_or_404(User,id=client.user_id)
            if client.is_approved:
                client.is_approved = False
                user.is_active=False
                user.save()
                client.save()
                return JsonResponse({"message": "Client deactivated successfully"}, status=200)
            else:
                return JsonResponse({"message": "Client is already deactivated"}, status=400)
        except ObjectDoesNotExist:
            return JsonResponse({"message": "Client not found"}, status=404)




class EmployeeListView(APIView):
    """
    API to fetch approved and unapproved employees
    """
    def get(self, request):
        approved_employees = Employee.objects.filter(is_approved=True,user__is_active=True)
        unapproved_employees = Employee.objects.filter(is_approved=False,user__is_active=True)

        approved_employees_serializer = EmployeeSerializer(approved_employees, many=True, context={"request": request})
        unapproved_employees_serializer = EmployeeSerializer(unapproved_employees, many=True, context={"request": request})

        return Response({
            'approved_employees': approved_employees_serializer.data,
            'unapproved_employees': unapproved_employees_serializer.data
        }, status=status.HTTP_200_OK)

class ApproveEmployeeView(APIView):
   
    def post(self, request, id):
        try:
            employee = Employee.objects.get(emp_id=id)
            employee.is_approved = True
            user = User.objects.get(id=employee.user_id)
            user.is_active=True
            user.save()
            employee.save()
            return Response({'message': 'Employee approved successfully'}, status=status.HTTP_200_OK)
        except Employee.DoesNotExist:
            return Response({'message': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)

class DeactivateEmployeeView(APIView):
    """
    View to deactivate an approved employee.
    """

    def post(self, request, emp_id, *args, **kwargs):
        try:
            employee = get_object_or_404(Employee, emp_id=emp_id)
            user = get_object_or_404(User,id=employee.user_id)
            if employee.is_approved:
                employee.is_approved = False
                user.is_active=False
                user.save()
                employee.save()
                return JsonResponse({"message": "Employee deactivated successfully"}, status=200)
            else:
                return JsonResponse({"message": "Employee is already deactivated"}, status=400)
        except ObjectDoesNotExist:
            return JsonResponse({"message": "Employee not found"}, status=404)

class ClientProfileView(APIView):
    global globalid

    def get(self, request):

        try:
            # Fetch the client associated with the user ID
            client = Client.objects.get(user_id=globalid)

            # Prepare the response data
            client_data = {
                "name": client.user.first_name,  # user's first name
                "email": client.user.email,  # user's email
                "company_name": client.company_name,
                "address": client.address,
                "phone": client.phone_number,
                "profile_picture": client.profile_picture.url if client.profile_picture else None
            }

            return Response({"success": True, **client_data}, status=200)

        except Client.DoesNotExist:
            return Response({"error": "Client data not found for this user"}, status=404)


    def post(self, request):
        try:
            # Fetch the client based on user_id
            client = Client.objects.get(user_id=globalid)

            # Update the client details
            client.company_name = request.data.get("company_name", client.company_name)
            client.address = request.data.get("address", client.address)
            client.phone_number = request.data.get("phone", client.phone_number)

            # Handle profile picture upload
            if "profile_picture" in request.FILES:
                profile_picture = request.FILES["profile_picture"]
                if client.profile_picture:
                    default_storage.delete(client.profile_picture.path)  # Delete old profile picture
                client.profile_picture = profile_picture

            client.save()

            return Response({"success": True, "message": "Profile updated successfully"}, status=200)

        except Client.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)

        except Exception as e:
            return Response({"error": str(e)}, status=400)
        


class EmployeeProfileView(APIView):
    global globalid
   
    def get(self, request):

        try:
            # Fetch the client associated with the user ID
            employee = Employee.objects.get(user_id=globalid)

            # Prepare the response data
            employee_data = {
                "name": employee.user.first_name,  # user's first name
                "email": employee.user.email,  # user's email
                "address": employee.address,
                "phone": employee.phone_number,
                "profile_picture": employee.profile_picture.url if employee.profile_picture else None
            }

            return Response({"success": True, **employee_data}, status=200)

        except Employee.DoesNotExist:
            return Response({"error": "Employee data not found for this user"}, status=404)


    def post(self, request):
        try:
            # Fetch the client based on user_id
            employee = Employee.objects.get(user_id=globalid)

            # Update the employee details
            employee.address = request.data.get("address", employee.address)
            employee.phone_number = request.data.get("phone", employee.phone_number)

            # Handle profile picture upload
            if "profile_picture" in request.FILES:
                profile_picture = request.FILES["profile_picture"]
                if employee.profile_picture:
                    default_storage.delete(employee.profile_picture.path)  # Delete old profile picture
                employee.profile_picture = profile_picture

            employee.save()

            return Response({"success": True, "message": "Profile updated successfully"}, status=200)

        except Employee.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)

        except Exception as e:
            return Response({"error": str(e)}, status=400)




#-----------------------------------------Role management




class AddRole(APIView):
    def get(self, request):
        roles = Role.objects.all().values("role_id", "role_name")
        return Response(list(roles))

    def post(self, request):
        try:
            data = JSONParser().parse(request)  # Parse JSON data
            name = data.get("role_name")

            # Validate required fields
            if not name:
                return JsonResponse({'success': False, 'message': 'Role name is required'}, status=400)

            # Check for duplicate role
            if Role.objects.filter(role_name=name).exists():
                return JsonResponse({'success': False, 'message': 'Role name already exists'}, status=400)

            # Create role entry
            role = Role.objects.create(role_name=name)

            return Response({'success': True, 'message': 'Role added successfully'})

        except Exception as e:
            return Response({'success': False, 'message': 'Error adding role', 'error': str(e)}, status=500)

class ModifyRole(APIView):
    def put(self, request, role_id):
        try:
            role = get_object_or_404(Role, role_id=role_id)
            data = request.data
            role.role_name = data.get('role_name', role.role_name)
            role.save()
            return JsonResponse({'success': True, 'message': 'Role updated successfully'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': 'Error updating role', 'error': str(e)}, status=500)

    def delete(self, request, role_id):
        try:
            role = get_object_or_404(Role, role_id=role_id)
            role.delete()
            return JsonResponse({'success': True, 'message': 'Role deleted successfully'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': 'Error deleting role', 'error': str(e)}, status=500)

class AssignRole(APIView):
    def get(self, request):
        assignedroles = Employee.objects.filter(is_approved=True).values("emp_id", "user__first_name", "emp_role__role_name")
        roles = Role.objects.all().values("role_id", "role_name")  # Fetch all roles
        employees = Employee.objects.filter(is_approved=True).values("emp_id", "user__first_name")  # Fetch all employees

        return Response({
            "assignedroles": list(assignedroles),
            "roles": list(roles),
            "employees": list(employees)
        })

    def post(self, request):
        try:
            data = JSONParser().parse(request)
            employee_id = data.get("employee_id")
            role_id = data.get("role_id")

            if not employee_id or not role_id:
                return JsonResponse({'success': False, 'message': 'Employee and role are required'}, status=400)

            employee = get_object_or_404(Employee, emp_id=employee_id)
            role = get_object_or_404(Role, role_id=role_id)

            employee.emp_role = role
            employee.save()
            Notification.objects.create(recipient=employee.user,message=f"You have been assigned as {role.role_name}")

            return Response({'success': True, 'message': 'Role assigned successfully'})

        except Exception as e:
            return Response({'success': False, 'message': 'Error assigning role', 'error': str(e)}, status=500)

class ModifyAssignedRole(APIView):
    def put(self, request, employee_id):
        try:
            data = request.data
            role_id = data.get("role_id")

            if not role_id:
                return JsonResponse({'success': False, 'message': 'Role is required'}, status=400)

            employee = get_object_or_404(Employee, employee_id=employee_id)
            role = get_object_or_404(Role, role_id=role_id)

            employee.role = role
            employee.save()
            Notification.objects.create(recipient=employee.user,message=f"You have been assigned as {role.role_name}")

            return JsonResponse({'success': True, 'message': 'Role updated successfully'})

        except Exception as e:
            return JsonResponse({'success': False, 'message': 'Error updating role', 'error': str(e)}, status=500)

    def delete(self, request, employee_id):
        try:
            employee = get_object_or_404(Employee, emp_id=employee_id)
            role = get_object_or_404(Role, role_id=2)
            employee.role = role  # Remove assigned role
            employee.save()

            return JsonResponse({'success': True, 'message': 'Assigned role deleted successfully'})

        except Exception as e:
            return JsonResponse({'success': False, 'message': 'Error deleting assigned role', 'error': str(e)}, status=500)

#--------------------------------------------------------------quotation


class SubmitQuotation(APIView):
    global globalclientid
    """
    API View for clients to submit a project quotation.
    """
  
    def post(self, request):
        data=request.data
        client=Client.objects.get(client_id=globalclientid)
       
        quotation = Quotation.objects.create(
                client=client ,
                project_name=data.get('project_name'),
                description=data.get('description'),
                budget=data.get('budget'),
                deadline=data.get('deadline'),
                document=request.FILES.get('document') ,
                status="Pending"
            )
        
        Notification.objects.create(recipient=User.objects.get(id=1),message=f"New Quotation from {client.user.first_name}")

        return Response({"message": "Quotation submitted successfully!"}, status=status.HTTP_201_CREATED)
        
class ApproveQuotation(APIView):
    """
    API View for admins to approve a submitted quotation and move it to Projects.
    """

    def post(self, request, id):
        try:
            quotation = Quotation.objects.get(id=id)

            if quotation.status == "Approved":
                return Response({"message": "Quotation is already approved."}, status=status.HTTP_400_BAD_REQUEST)

            # Create a project entry from the approved quotation
            project = Project.objects.create(
                project_name=quotation.project_name,
                description=quotation.description,
                budget=quotation.budget,
                deadline=quotation.deadline,
                client=quotation.client,  # Assuming a ForeignKey to Client model
                document=quotation.document,
                status="Ongoing"
            )

            # Mark quotation as approved
            quotation.status = "Approved"
            quotation.save()
            Notification.objects.create(recipient=quotation.client,message=f"Quotation:{quotation.project_name} approved")

            return Response({"message": "Quotation approved, and project created successfully!"}, status=status.HTTP_200_OK)

        except Quotation.DoesNotExist:
            return Response({"message": "Quotation not found."}, status=status.HTTP_404_NOT_FOUND)

class QuotationListView(APIView):
    global globalclientid
    def get(self, request):
        quotations = Quotation.objects.filter(client_id=globalclientid)

        quotation_serializer = QuotationSerializer(quotations, many=True, context={"request": request})

        return Response({
            'quotations': quotation_serializer.data}, status=status.HTTP_200_OK)
    
class ClientQuotations(APIView):
    def get(self, request):
        quotations = Quotation.objects.all()

        quotation_serializer = QuotationSerializer(quotations, many=True, context={"request": request})

        return Response({
            'quotations': quotation_serializer.data}, status=status.HTTP_200_OK)


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Quotation, Project  # adjust your imports if needed
from django.utils.dateparse import parse_date

class ApproveQuotation(APIView):

    def post(self, request, id):
        try:
            quotation = Quotation.objects.get(id=id)

            if quotation.status == "Approved":
                return Response({"message": "Quotation is already approved."}, status=status.HTTP_400_BAD_REQUEST)

            # Get estimate amount and deadline from request
            estimate_amount = request.data.get("estimate_amount")
            estimated_deadline = request.data.get("estimated_deadline")

            if not estimate_amount or not estimated_deadline:
                return Response({"message": "Estimate amount and estimated deadline are required."},
                                status=status.HTTP_400_BAD_REQUEST)

            # Parse deadline to date if needed
            parsed_deadline = parse_date(estimated_deadline)

            # Create project from quotation
            project = Project.objects.create(
                project_name=quotation.project_name,
                description=quotation.description,
                budget=estimate_amount,
                deadline=parsed_deadline,
                client=quotation.client,
                status="Ongoing"
            )

            # Mark quotation as approved
            quotation.status = "Approved"
            quotation.save()

            return Response({"message": "Quotation approved, and project created successfully!"}, status=status.HTTP_200_OK)

        except Quotation.DoesNotExist:
            return Response({"message": "Quotation not found."}, status=status.HTTP_404_NOT_FOUND)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ObjectDoesNotExist
from .models import Team, Employee
from .serializers import TeamSerializer

class CreateTeamAPI(APIView):
    def post(self, request):
        """Create a new team"""
        try:
            data = request.data
            team_name = data.get("team_name")
            member_ids = data.get("members", [])
            team_lead_id = data.get("team_lead")

            if not team_name or not member_ids or not team_lead_id:
                return Response({"error": "All fields are required!"}, status=status.HTTP_400_BAD_REQUEST)

            if team_lead_id not in member_ids:
                return Response({"error": "Team lead must be a member!"}, status=status.HTTP_400_BAD_REQUEST)

            # Create the team
            team = Team.objects.create(team_name=team_name, team_lead_id=team_lead_id)

            # Assign members
            if isinstance(member_ids, list) and all(isinstance(i, int) for i in member_ids):
                team.members.set(member_ids)
            else:
                team.members.set(Employee.objects.filter(emp_id__in=member_ids))  

            return Response({"message": "Team created successfully!"}, status=status.HTTP_201_CREATED)

        except ObjectDoesNotExist:
            return Response({"error": "Invalid team lead or members!"}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def put(self, request, team_id):
        """Update an existing team"""
        try:
            data = request.data
            team_name = data.get("team_name")
            member_ids = data.get("members", [])
            team_lead_id = data.get("team_lead")

            if not team_name or not member_ids or not team_lead_id:
                return Response({"error": "All fields are required!"}, status=status.HTTP_400_BAD_REQUEST)

            if team_lead_id not in member_ids:
                return Response({"error": "Team lead must be a member!"}, status=status.HTTP_400_BAD_REQUEST)

            # Fetch existing team
            team = Team.objects.get(pk=team_id)
            team.team_name = team_name
            team.team_lead_id = team_lead_id
            team.save()

            # Update team members
            if isinstance(member_ids, list) and all(isinstance(i, int) for i in member_ids):
                team.members.set(member_ids)
            else:
                team.members.set(Employee.objects.filter(emp_id__in=member_ids))

            return Response({"message": "Team updated successfully!"}, status=status.HTTP_200_OK)

        except Team.DoesNotExist:
            return Response({"error": "Team not found!"}, status=status.HTTP_404_NOT_FOUND)
        except ObjectDoesNotExist:
            return Response({"error": "Invalid team lead or members!"}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    def delete(self, request, team_id):
        team = get_object_or_404(Team, team_id=team_id)
        team.status=False
        team.save()
        return Response({"message": "Team deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


class EmployeeListAPI(APIView):
    def get(self, request):
        assigned_emp_ids = Team.objects.values_list('members__emp_id', flat=True).distinct()
        print(assigned_emp_ids)
        # Exclude emp_role_id = 1 and employees already in a team
        employees = Employee.objects.select_related("emp_role").exclude(
            emp_role_id=1
        ).exclude(emp_id__in=assigned_emp_ids).exclude(is_approved=0)

        serializer = EmployeeSerializer(employees, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class TeamListView(APIView):
    def get(self, request):
        teams = Team.objects.filter(status=True)
        serializer = TeamSerializer(teams, many=True)
        return Response(serializer.data)

class TeamListView1(APIView):
    def get(self, request):
        assigned_team_ids = Project.objects.values_list('team_id', flat=True)
        teams = Team.objects.filter(status=True).exclude(team_id__in=assigned_team_ids)
        serializer = TeamSerializer(teams, many=True)
        return Response(serializer.data)

class ProjectListView(generics.ListAPIView):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer


class AssignProjectTeamView(APIView):
    def post(self, request):
        project_id = request.data.get("project_id")
        team_id = request.data.get("team_id")

        try:
            project = Project.objects.get(id=project_id)
            team = Team.objects.get(team_id=team_id)
            project.team = team
            project.save()
            employee=Employee.objects.get(emp_id=team.team_lead.emp_id)
            user=User.objects.get(id=employee.user_id)
            
            Notification.objects.create(
            recipient=user,  # Assuming the team has a lead
            message=f"You have been assigned a new project: {project.project_name}"
    )
            return Response({"message": "Team assigned successfully"}, status=status.HTTP_200_OK)
        except Project.DoesNotExist:
            return Response({"error": "Project not found"}, status=status.HTTP_404_NOT_FOUND)
        except Team.DoesNotExist:
            return Response({"error": "Team not found"}, status=status.HTTP_404_NOT_FOUND)

@csrf_exempt
def mark_project_complete(request, project_id):
    if request.method == "PUT":
        try:
            project = get_object_or_404(Project, id=project_id)
            project.status = "Completed"
            project.save()
            Notification.objects.create(recipient=project.client,message=f"Project completed")

            return JsonResponse({"message": "Project marked as completed!"}, status=200)
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=400)

# class ProjectList(generics.ListAPIView):
#     global globalemployeeid
#     print(globalemployeeid)
#     # # employee = get_object_or_404(Employee, emp_id=globalemployeeid)
#     # print(employee)
#     queryset = Project.objects.all()
#     serializer_class = ProjectSerializer


class ProjectList(APIView):

    def get(self, request):
        global globalemployeeid
        employee = get_object_or_404(Employee, emp_id=globalemployeeid)
        projects = Project.objects.filter(team__members=employee) or Project.objects.filter(team__team_lead=employee)
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)



from datetime import date
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Project, Module, Employee, Notification
from .serializers import ModuleSerializer

class AssignModule(APIView):
    def get(self, request, project_id=None):
        """
        Retrieve the list of assigned modules for a given project.
        If project_id is not provided, return all assigned modules.
        """
        if project_id:
            project = get_object_or_404(Project, id=project_id)
            modules = Module.objects.filter(project=project)
        else:
            modules = Module.objects.all()
        serializer = ModuleSerializer(modules, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        """
        Assign a new module to a team member.
        """
        global globalemployeeid  # The logged-in user's employee ID
        data = request.data

        project_id = data.get("project_id")
        module_name = data.get("module_name")
        assigned_to_id = data.get("assigned_to")
        deadline = data.get("deadline")

        # Validate deadline
        if not deadline:
            return Response({"error": "Deadline is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            deadline_date = date.fromisoformat(deadline)
        except ValueError:
            return Response({"error": "Invalid deadline format. Use YYYY-MM-DD."}, status=status.HTTP_400_BAD_REQUEST)

        if deadline_date < date.today():
            return Response({"error": "Deadline must be today or a future date."}, status=status.HTTP_400_BAD_REQUEST)

        # Get the logged-in employee (team lead)
        team_lead = get_object_or_404(Employee, emp_id=globalemployeeid)

        # Validate the project
        project = get_object_or_404(Project, id=project_id)

        # Ensure the logged-in user is the team lead of this project
        if project.team.team_lead != team_lead:
            return Response({"error": "You are not the team lead of this project."}, status=status.HTTP_403_FORBIDDEN)

        # Validate assigned employee
        assigned_employee = get_object_or_404(Employee, emp_id=assigned_to_id)

        if assigned_employee not in project.team.members.all():
            return Response({"error": "The selected employee is not part of this project team."}, status=status.HTTP_400_BAD_REQUEST)

        # Create module assignment with deadline
        assignment = Module.objects.create(
            project=project,
            module_name=module_name,
            assigned_to=assigned_employee,
            deadline=deadline_date
        )

        # Create a notification for the assigned employee
        Notification.objects.create(
            recipient=assigned_employee.user,
            message=f"You have been assigned a new module: {module_name} (Deadline: {deadline})"
        )

        serializer = ModuleSerializer(assignment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)



class TeamMembersView(APIView):
    def get(self, request, team_id):
        # Fetch the team object
        team = get_object_or_404(Team, team_id=team_id)

        # Get all members of the team
        members = team.members.all()

        # Serialize the data
        serializer = EmployeeSerializer(members, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)
    
class AssignedModulesView(APIView):

    def get(self, request):
        global globalemployeeid
        employee = get_object_or_404(Employee, emp_id=globalemployeeid)        
        assigned_modules = Module.objects.filter(assigned_to_id=employee).prefetch_related("progress_updates")
        serializer = ModuleSerializer(assigned_modules, many=True)
        return Response(serializer.data)
    
class SubmitProgressUpdate(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        module_id = request.data.get("module")
        progress_description = request.data.get("progress_description")
        document = request.FILES.get("document")

        try:
            module = Module.objects.get(module_id=module_id)
            progress_update = ProgressUpdate(module=module, progress_description=progress_description, document=document)
            progress_update.save()
            
            return Response({"message": "Progress updated successfully!", "progress_percentage": progress_update.progress_percentage})
        except Module.DoesNotExist:
            return Response({"error": "Module not found"}, status=404)



class TeamLeadView(APIView):
    global globalemployeeid
    def get(self, request):
        team_lead = get_object_or_404(Employee, emp_id=globalemployeeid)

        # Fetch the team where the employee is the team lead
        team = get_object_or_404(Team, team_lead=team_lead)

        
        # Get all members of the team (Many-to-Many relation)
        members = Employee.objects.filter(teams=team)

        # Get projects assigned to this team
        projects = Project.objects.filter(team=team)


        # Get modules assigned to each member
        modules_data = []
        for member in members:
            modules = Module.objects.filter(assigned_to=member)
            serialized_modules = ModuleSerializer(modules, many=True).data
            modules_data.append({
                "member": EmployeeSerializer(member).data,
                "modules": serialized_modules
            })

        # Serialize data
        team_data = TeamSerializer(team).data
        projects_data = ProjectSerializer(projects, many=True).data

        return Response({
            "team": team_data,
            "projects": projects_data,
            "members": EmployeeSerializer(members, many=True).data,
            "modules": modules_data
        })


class ModulesView(APIView):
    global globalemployeeid
    def get(self, request):
        team_lead = get_object_or_404(Employee, emp_id=globalemployeeid)

        # Fetch the team where the employee is the team lead
        team = get_object_or_404(Team, team_lead=team_lead)

        members = team.members.all()
        
        # Get all projects assigned to the team
        projects = Project.objects.filter(team=team)

        team_data = {
            "team_name": team.team_name,
            "team_lead": team.team_lead.user.first_name,
            "projects": []
        }

        for project in projects:
            project_modules = Module.objects.filter(project=project)
            modules_data = []

            for module in project_modules:
                progress = ProgressUpdate.objects.filter(module=module).order_by("-timestamp").first()
                modules_data.append({
                    "module_id": module.module_id,
                    "module_name": module.module_name,
                    "assigned_to": module.assigned_to.user.first_name,
                    "status": module.status,
                    "progress_percentage": progress.progress_percentage if progress else 0,
                    "document":request.build_absolute_uri(progress.document.url) if progress and progress.document else None,
                })

            team_data["projects"].append({
                "project_id": project.id,
                "project_name": project.project_name,
                "description": project.description,
                "deadline": project.deadline,
                "status": project.status,
                "modules": modules_data
            })

        return Response(team_data)


class CompleteProgressView(APIView):
    def post(self, request, module_id):
        module = get_object_or_404(Module, module_id=module_id)
        module.status="completed"
        print(module)
        module.save()
        # Create a final progress update
        progress_update = ProgressUpdate.objects.create(
            module=module,
            progress_description="Module Completed",
            progress_percentage=100,  # Set progress to 100%
            document=None  # Optional: Can attach a final report if needed
        )

        return Response({"message": "Module marked as completed!"}, status=status.HTTP_200_OK)
    


from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Notification
from .serializers import NotificationSerializer

@api_view(['GET'])
def get_notifications(request):
    global globalid
    notifications = Notification.objects.filter(recipient_id=globalid, is_read=False).order_by('-created_at')
    serializer = NotificationSerializer(notifications, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def create_notification(request):
    Notification.objects.create(
        recipient_id=request.data["recipient_id"],
        message=request.data["message"]
    )
    return Response({"message": "Notification created"}, status=201)

@api_view(['PUT'])
def mark_as_read(request, notification_id):
    notification = Notification.objects.get(id=notification_id)
    notification.is_read = True
    notification.save()
    return Response({"message": "Notification marked as read"})




class DashboardStatsView(APIView):
    """ Fetch statistics for dashboard display """
    def get(self, request):
        # Count employees, clients, projects, modules, and teams
        employee_count = Employee.objects.count()
        client_count = Client.objects.count()
        project_count = Project.objects.count()
        quotation_count =Quotation.objects.count()
        module_count = Module.objects.count()
        team_count = Team.objects.filter(status=True).count()

        # Get pending approvals
        pending_employee_approvals = Employee.objects.filter(is_approved=False,user__is_active=True).count()
        pending_client_approvals = Client.objects.filter(is_approved=False,user__is_active=True).count()

        # Fetch projects with modules and teams
        projects = Project.objects.select_related('client', 'team').prefetch_related('assignments__progress_updates').all()

        project_data = [
            {
                "project_id": project.id,
                "project_name": project.project_name,
                "description": project.description,
                "status": project.status,
                "deadline": project.deadline,
                "team_name": project.team.team_name if project.team else "Unassigned",
                "modules": [
                    {
                        "module_id": module.module_id,
                        "module_name": module.module_name,
                        "status": module.status,
                        "progress_percentage": module.progress_updates.last().progress_percentage if module.progress_updates.exists() else 0
                    }
                    for module in project.assignments.all()
                ]
            }
            for project in projects
        ]

        return Response({
            "totalEmployees": employee_count,
            "totalClients": client_count,
            "totalProjects": project_count,
            "totalModules": module_count,
            "totalTeams": team_count,
            "totalQuotations":quotation_count,
            "pendingEmployeeApprovals": pending_employee_approvals,
            "pendingClientApprovals": pending_client_approvals,
            "projects": project_data
        })


class EmployeeView(APIView):
    """ Fetch list of employees """
    def get(self, request):
        employees = Employee.objects.select_related('user', 'emp_role').all()
        employee_data = [
            {
                "emp_id": emp.emp_id,
                "name": emp.user.first_name + " " + emp.user.last_name,
                "role": emp.emp_role.role_name,
                "phone": emp.phone_number,
                "approved": emp.is_approved
            }
            for emp in employees
        ]
        return Response(employee_data)

class ClientView(APIView):
    """ Fetch list of clients """
    def get(self, request):
        clients = Client.objects.select_related('user').all()
        client_data = [
            {
                "client_id": client.client_id,
                "name": client.user.first_name + " " + client.user.last_name,
                "company": client.company_name,
                "phone": client.phone_number,
                "approved": client.is_approved
            }
            for client in clients
        ]
        return Response(client_data)

class ProjectView(APIView):
    """ Fetch project list along with module details """
    def get(self, request):
        projects = Project.objects.select_related('client', 'team').all()
        project_data = []
        
        for project in projects:
            modules = Module.objects.filter(project=project)
            module_data = [
                {
                    "module_id": module.module_id,
                    "module_name": module.module_name,
                    "assigned_to": module.assigned_to.user.first_name,
                    "status": module.status,
                }
                for module in modules
            ]
            
            project_data.append({
                "project_id": project.id,
                "project_name": project.project_name,
                "description": project.description,
                "client": project.client.user.first_name,
                "budget": project.budget,
                "deadline": project.deadline,
                "status": project.status,
                "team": project.team.team_name if project.team else None,
                "modules": module_data
            })
        
        return Response(project_data)

class TeamView(APIView):
    """ Fetch team details along with members """
    def get(self, request):
        teams = Team.objects.select_related('team_lead').prefetch_related('members').all()
        team_data = [
            {
                "team_id": team.team_id,
                "team_name": team.team_name,
                "team_lead": team.team_lead.user.first_name,
                "members": [member.user.first_name for member in team.members.all()]
            }
            for team in teams
        ]
        return Response(team_data)


from io import BytesIO
from django.http import HttpResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from .models import Project

def generate_project_pdf(request):
    projects = Project.objects.all()

    # Apply filters
    from_date = request.GET.get("from_date")
    to_date = request.GET.get("to_date")
    status = request.GET.get("status")
    client_id = request.GET.get("client_id")
    team_id = request.GET.get("team_id")
    search_query = request.GET.get("search")

    if from_date and to_date:
        projects = projects.filter(deadline__range=[from_date, to_date])
    if status:
        projects = projects.filter(status=status)
    if client_id:
        projects = projects.filter(client_id=client_id)
    if team_id:
        projects = projects.filter(team_id=team_id)
    if search_query:
        projects = projects.filter(
            Q(project_name__icontains=search_query) | 
            Q(client__company_name__icontains=search_query) |
            Q(team__team_name__icontains=search_query)
        )

    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    p.setFont("Helvetica", 12)

    p.drawString(100, 750, "Filtered Project Report")
    y = 730  

    for project in projects:
        p.drawString(100, y, f"Project: {project.project_name}, Status: {project.status}, Deadline: {project.deadline}")
        y -= 20  

        if y < 50:
            p.showPage()
            p.setFont("Helvetica", 12)
            y = 750  

    p.save()
    buffer.seek(0)

    response = HttpResponse(buffer, content_type="application/pdf")
    response["Content-Disposition"] = 'attachment; filename="filtered_project_report.pdf"'
    return response

import openpyxl
from django.http import HttpResponse
from .models import Project

def generate_project_excel(request):
    projects = Project.objects.all()

    # Apply filters
    from_date = request.GET.get("from_date")
    to_date = request.GET.get("to_date")
    status = request.GET.get("status")
    client_id = request.GET.get("client_id")
    team_id = request.GET.get("team_id")
    search_query = request.GET.get("search")

    if from_date and to_date:
        projects = projects.filter(deadline__range=[from_date, to_date])
    if status:
        projects = projects.filter(status=status)
    if client_id:
        projects = projects.filter(client_id=client_id)
    if team_id:
        projects = projects.filter(team_id=team_id)
    if search_query:
        projects = projects.filter(
            Q(project_name__icontains=search_query) | 
            Q(client__company_name__icontains=search_query) |
            Q(team__team_name__icontains=search_query)
        )

    workbook = openpyxl.Workbook()
    sheet = workbook.active
    sheet.append(["Project Name", "Status", "Deadline", "Client", "Team"])

    for project in projects:
        sheet.append([
            project.project_name, 
            project.status, 
            project.deadline, 
            project.client.company_name if project.client else "N/A",
            project.team.team_name if project.team else "Unassigned"
        ])

    response = HttpResponse(content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    response["Content-Disposition"] = 'attachment; filename="filtered_project_report.xlsx"'
    
    workbook.save(response)
    return response




from django.db.models import Q
from django.utils.dateparse import parse_date
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Project
from .serializers import ProjectSerializer
from django.http import JsonResponse
from .models import Project
from django.db.models import Q

from django.http import JsonResponse
from django.db.models import Q
from .models import Project, Module  # Importing models

def get_filtered_projects(request):
    from_date = request.GET.get("from_date")
    to_date = request.GET.get("to_date")
    status = request.GET.get("status")
    client_id = request.GET.get("client_id")
    team_id = request.GET.get("team_id")
    search_query = request.GET.get("search")  # Search by project name, team, or client

    projects = Project.objects.all()

    # Apply filters
    if from_date and to_date:
        projects = projects.filter(deadline__range=[from_date, to_date])
    if status:
        projects = projects.filter(status=status)
    if client_id:
        projects = projects.filter(client_id=client_id)
    if team_id:
        projects = projects.filter(team_id=team_id)
    
    # Apply search (Project name, Assigned Team, Client)
    if search_query:
        projects = projects.filter(
            Q(project_name__icontains=search_query) | 
            Q(client__company_name__icontains=search_query) |
            Q(team__team_name__icontains=search_query)
        )

    project_data = []

    for project in projects:
        # Get modules related to the current project
        modules = Module.objects.filter(project=project).values("module_id", "module_name", "assigned_to__user__first_name")

        project_data.append({
            "project_id": project.id,
            "project_name": project.project_name,
            "status": project.status,
            "deadline": project.deadline,
            "client": project.client.company_name if project.client else "N/A",
            "team": project.team.team_name if project.team else "Unassigned",
            "modules": list(modules),  # Add module details
        })

    return JsonResponse(project_data, safe=False)



def get_filtered_client_projects(request):
    from_date = request.GET.get("from_date")
    to_date = request.GET.get("to_date")
    status = request.GET.get("status")
    client_id = globalclientid
    search_query = request.GET.get("search")  # Search by project name, assigned team, or client

    projects = Project.objects.all()

    # Apply filters
    if from_date and to_date:
        projects = projects.filter(deadline__range=[from_date, to_date])
    if status:
        projects = projects.filter(status=status)

    
    # Apply search (Project name, Assigned Team, Client)
    if search_query:
        projects = projects.filter(
            Q(project_name__icontains=search_query)         )

    project_data = [
        {
            "project_id": project.id,
            "project_name": project.project_name,
            "status": project.status,
        }
        for project in projects
    ]

    return JsonResponse(project_data, safe=False)


class ClientDashboardView(APIView):
    def get(self, request, *args, **kwargs):
        global globalclientid
        client_id = globalclientid  # Replace with actual method to get client ID

        quotations = Quotation.objects.filter(client_id=client_id)
        projects = Project.objects.filter(client_id=client_id)

        quotations_data = QuotationSerializer(quotations, many=True).data
        projects_data = ProjectSerializer(projects, many=True).data

        return Response({
            "quotations": quotations_data,
            "projects": projects_data,
        })



from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .models import ChatMessage
from .serializers import ChatMessageSerializer
from django.contrib.auth.models import User
from rest_framework.response import Response
from rest_framework.decorators import api_view
from .models import ChatMessage
from .serializers import ChatMessageSerializer

@api_view(["GET"])
def get_chat_messages(request, receiver_id):
    global globalemployeeid  # Assuming this holds the logged-in user's ID
    user =Employee.objects.get(emp_id=globalemployeeid) 
    sender=User.objects.get(id=user.user_id)
    user=Employee.objects.get(emp_id=receiver_id) 
    reciever=User.objects.get(id=user.user_id)

    messages = ChatMessage.objects.filter(
        sender_id=sender, receiver_id=reciever
    ) | ChatMessage.objects.filter(
        sender_id=reciever, receiver_id=sender
    )
    messages = messages.order_by("timestamp")

    serialized_messages = []
    for message in messages:
        sender_name = "You" if message.sender.id == globalemployeeid else message.sender.first_name
        receiver_name = message.receiver.first_name

        serialized_messages.append({
            "id": message.id,
            "sender": message.sender.id,
            "receiver": message.receiver.id,
            "message": message.message,
            "timestamp": message.timestamp,
            "sender_name": sender_name,  # Updated sender name
            "receiver_name": receiver_name
        })

    return Response(serialized_messages)


from django.contrib.auth.models import User
from rest_framework.response import Response
from rest_framework.decorators import api_view
from .models import ChatMessage
from .serializers import ChatMessageSerializer

@api_view(["POST"])
def send_chat_message(request):
    global globalemployeeid
    print("Received Data:", request.data)  # Debugging: Print incoming request data

    sender_id = globalemployeeid
    receiver_id = request.data.get("receiver")
    message_text = request.data.get("message")

    # Validate required fields
    if not sender_id or not receiver_id or not message_text:
        return Response({"error": "Missing sender, receiver, or message"}, status=400)

    try:
        user =Employee.objects.get(emp_id=sender_id) 
        sender = User.objects.get(id=user.user_id)
        user =Employee.objects.get(emp_id=receiver_id) 
        receiver = User.objects.get(id=user.user_id)
        print(sender)
        chat_message = ChatMessage.objects.create(
            sender=sender,
            receiver=receiver,
            message=message_text
        )

        serializer = ChatMessageSerializer(chat_message)
        return Response(serializer.data, status=201)

    except User.DoesNotExist:
        return Response({"error": "Invalid sender or receiver ID"}, status=400)
    
    except Exception as e:
        import traceback
        print("Error creating chat message:", traceback.format_exc())  # Logs the full error
        return Response({"error": str(e)}, status=500)


from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Employee
from .serializers import EmployeeSerializer

@api_view(["GET"])
def get_employee_details(request, emp_id):
    employee = get_object_or_404(Employee, emp_id=emp_id)
    serializer = EmployeeSerializer(employee)
    return Response(serializer.data)









# views.py
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.http import JsonResponse
from django.core.cache import cache
import json
from .utils import generate_otp, send_otp_to_email

@api_view(['POST'])
def send_otp(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        print(email)
        try:
            # user = User.objects.get(email=email)
            otp = generate_otp()
            cache.set(email, otp, timeout=300)  # 5 minutes
            send_otp_to_email(email, otp)
            return JsonResponse({"message": "OTP sent successfully"}, status=200)
        except User.DoesNotExist:
            return JsonResponse({"error": "User with this email does not exist"}, status=404)
    else:
            return JsonResponse({"error": "Invalid request method."}, status=405)
    

@api_view(['POST'])
def reset_password(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        otp = data.get('otp')
        new_password = data.get('new_password')

        cached_otp = cache.get(email)
        if cached_otp != otp:
            return JsonResponse({"error": "Invalid OTP"}, status=400)

        try:
            user = User.objects.get(email=email)
            user.password=new_password
            user.save()
            cache.delete(email)
            return JsonResponse({"message": "Password reset successful"}, status=200)
        except User.DoesNotExist:
            return JsonResponse({"error": "User not found"}, status=404)
