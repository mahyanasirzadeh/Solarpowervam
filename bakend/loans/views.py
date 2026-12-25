from rest_framework import generics
from .models import SolarSystem, LoanApplication
from .serializers import SolarSystemSerializer ,LoanApplicationSerializer



class SolarSystemListView(generics.ListAPIView):
    queryset = SolarSystem.objects.filter(is_active=True)
    serializer_class = SolarSystemSerializer




class LoanApplicationCreateView(generics.CreateAPIView):
    queryset = LoanApplication.objects.all()
    serializer_class = LoanApplicationSerializer
        