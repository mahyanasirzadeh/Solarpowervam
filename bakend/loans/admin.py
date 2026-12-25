from django.contrib import admin
from .models import SolarSystem, LoanApplication
import jdatetime
from django.utils import timezone


admin.site.register(SolarSystem)

@admin.register(LoanApplication)
class LoanApplicationAdmin (admin.ModelAdmin):
    list_display = ["first_name","last_name","phone_number","solar_system","jalali_created_at"]
    list_filter = ["mehr_iran_account","province"]
    search_fields = ["first_name","last_name","national_code","phone_number"]


    def jalali_created_at(self, obj):
        local_time = timezone.localtime(obj.created_at)
        return jdatetime.datetime.fromgregorian(datetime=local_time).strftime("%Y/%m/%d %H:%M")
    jalali_created_at.short_description = "تاریخ ثبت"