from django.urls import path
from .views import (
    # Authentication
    register_user, login_view,

    # Clients
    ClientView, ClientProfileView, ClientDashboardView, ClientListView, ApproveClientView, ClientQuotations,DeactivateClientView,

    # Employees
    EmployeeView, EmployeeProfileView, EmployeeListView, ApproveEmployeeView,DeactivateEmployeeView,

    # Roles
    AddRole, ModifyRole, AssignRole, ModifyAssignedRole,

    # Quotations
    QuotationListView, SubmitQuotation, ApproveQuotation,

    # Projects & Modules
    ProjectView, ProjectListView, ProjectList, AssignProjectTeamView, 
    TeamMembersView, AssignModule, AssignedModulesView,
    ModulesView, SubmitProgressUpdate, CompleteProgressView, mark_project_complete,

    # Teams
    TeamView, CreateTeamAPI, EmployeeListAPI, TeamListView, TeamLeadView, TeamListView1,

    # Notifications
    get_notifications, create_notification, mark_as_read,

    # Reports & Exports
    generate_project_pdf, generate_project_excel, get_filtered_projects,get_filtered_client_projects,

    # Dashboard
    DashboardStatsView, reset_password, send_otp,

    # User Profile
    user_profile,

    # Chat
    get_chat_messages,send_chat_message,get_employee_details
)

urlpatterns = [

    # Authentication
    path('register/', register_user, name='register_user'),
    path('login/', login_view, name='login'),
    path('/', login_view, name='login'),

    # Clients
    path('clients/', ClientView.as_view(), name='client-list'),
    path("clientprofile/", ClientProfileView.as_view(), name="clientprofile"),
    path("clientdashboard/", ClientDashboardView.as_view(), name="clientdashboard"),
    path("approve_client/", ClientListView.as_view(), name="approve_client"),
    path('approve_client/<int:id>/', ApproveClientView.as_view(), name='approve_client'),
    path('clientquotationlist/', ClientQuotations.as_view(), name='clientquotationlist'),
    path("deactivate_client/<int:client_id>/", DeactivateClientView.as_view(), name="deactivate_client"),

    # Employees
    path('employees/', EmployeeView.as_view(), name='employee-list'),
    path("employeeprofile/", EmployeeProfileView.as_view(), name="employeeprofile"),
    path("approve_employees/", EmployeeListView.as_view(), name="approve_employee"),
    path('approve_employees/<int:id>/', ApproveEmployeeView.as_view(), name='approve_employee'),
    path("deactivate_employee/<int:emp_id>/", DeactivateEmployeeView.as_view(), name="deactivate_employee"),

    # Roles
    path('addrole/', AddRole.as_view(), name='role-add'),
    path('modifyrole/<int:role_id>/', ModifyRole.as_view(), name='role-modify'),
    path('assignrole/', AssignRole.as_view(), name='role-assign'),
    path('modifyassign/<int:role_id>/', ModifyAssignedRole.as_view(), name='role-modify'),

    # Quotations
    path('quotations/', SubmitQuotation.as_view(), name='quotations-list'),
    path('quotations/approve/<int:pk>/', ApproveQuotation.as_view(), name='quotation-approve'),
    path('quotationlist/', QuotationListView.as_view(), name='quotationlist'),
    path('approvequotation/<int:id>/', ApproveQuotation.as_view(), name='approvequotations'),

    # Projects & Modules
    path('projects/', ProjectView.as_view(), name='project-list'),
    path("projectslist/", ProjectList.as_view(), name="projectslist"),
    path("projectassign/", AssignProjectTeamView.as_view(), name="projectassign"),
    path('projectupdate/<int:project_id>/', mark_project_complete, name='projectupdate'),
    path("assignmodule/", AssignModule.as_view(), name="assignmodule"),
    path("assignedmodule/", AssignedModulesView.as_view(), name="assignedmodule"),
    path("submitprogress/", SubmitProgressUpdate.as_view(), name="submitprogress"),
    path('assignmodule/<int:project_id>/', AssignModule.as_view(), name='assignmodule'),
    path('progress/complete/<int:module_id>/', CompleteProgressView.as_view(), name='complete_progress'),
    path("moduledetails/", ModulesView.as_view(), name=""),

    # Teams
    path("createteam/", CreateTeamAPI.as_view(), name="create_team"),
    path("createteam/<int:team_id>/", CreateTeamAPI.as_view(), name="update-team"),
    path("employees1/", EmployeeListAPI.as_view(), name="get_employees"),
    path("teams/", TeamListView.as_view(), name="get_teams"),
    path("teams1/", TeamListView1.as_view(), name="get_teams1"),
    path('teamdetails/', TeamLeadView.as_view(), name='teamdetails'),
    path("team/<int:team_id>/members/", TeamMembersView.as_view(), name="team-members"),

    # Notifications
    path('notifications/', get_notifications, name='notifications'),
    path('notifications/create/', create_notification, name='create_notification'),
    path('notifications/<int:notification_id>/mark-read/', mark_as_read, name='mark_as_read'),

    # Reports & Exports
    path("export/pdf", generate_project_pdf, name="export-pdf"),
    path("export/excel", generate_project_excel, name="export-projects-excel"),
    path("report/", get_filtered_projects, name="report"),
    path("clientreport/", get_filtered_client_projects, name="clientreport"),

    # Dashboard
    path('dashboard-stats/', DashboardStatsView.as_view(), name='dashboard-stats'),

    # User Profile
    path('profile/', user_profile, name='profile'),

    # Chat
    path("chat/<int:receiver_id>/", get_chat_messages, name="chat-messages"),
   # path("chat/", get_chat_messages, name="chat-messages"),
    path("chat/send/", send_chat_message, name="send-message"),
    path("employees/<int:emp_id>/", get_employee_details, name="get-employee-details"),

    #password
    path('send-otp/', send_otp,name="send_otp"),
    path('reset-password/', reset_password,name="reset_password"),

]
