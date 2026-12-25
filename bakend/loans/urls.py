from django.urls import path 
from .views import SolarSystemListView , LoanApplicationCreateView




urlpatterns = [
    path("solar_systems/",SolarSystemListView.as_view(), name="solar_system_list"),
    path ("loan_applications/",LoanApplicationCreateView.as_view(), name="loan_application_create"),
]
