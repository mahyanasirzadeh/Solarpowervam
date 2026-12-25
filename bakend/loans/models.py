from django.db import models

class SolarSystem(models.Model):
    name = models.CharField(max_length=100)
    power_kw = models.DecimalField( max_digits=5, decimal_places=2)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="solar_systems/", blank=True , null=True)
    usage = models.TextField(blank=True)
    price = models.PositiveBigIntegerField()
    is_active = models.BooleanField(default=True)


    def __str__(self):
        return self.name
    




class LoanApplication(models.Model):
    first_name = models.CharField( max_length=100) 
    last_name = models.CharField( max_length=100)   
    national_code = models.CharField( max_length=10)
    phone_number = models.CharField( max_length=11)
    job = models.CharField( max_length=100)
    province = models.CharField( max_length=100)
    city = models.CharField( max_length=100)
    installation_address = models.TextField()
    mehr_iran_account = models.BooleanField(default=False)
    solar_system = models.ForeignKey(SolarSystem ,  on_delete=models.PROTECT)


    created_at = models.DateTimeField( auto_now_add=True)


    def __str__(self):
        return f"{self.first_name} {self.last_name}"
    
