from rest_framework import serializers
from .models import SolarSystem, LoanApplication



def to_english_digits(value):
    persian = "۰۱۲۳۴۵۶۷۸۹"
    arabic = "٠١٢٣٤٥٦٧٨٩"
    for i in range(10):
        value = value.replace(persian[i], str(i)).replace(arabic[i], str(i))
    return value


class SolarSystemSerializer(serializers.ModelSerializer):
    use = serializers.CharField(source="usage")
    class Meta:
        model = SolarSystem
        fields = ["id" , "name","use", "price","description","image"]





class LoanApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = LoanApplication
        fields = [
            "id",
            "first_name",
            "last_name",
            "national_code",
            "phone_number",
            "job",
            "province",
            "city",
            "installation_address",
            "mehr_iran_account",
            "solar_system",

        ]


    def validate_national_code(self, value):
        value = to_english_digits(value.strip())
        if not (value.isdigit() and len(value) == 10):
            raise serializers.ValidationError("کد ملی باید ۱۰ رقم باشد.")
        return value

    def validate_phone_number(self, value):
        value = to_english_digits(value.strip())
        if not (value.isdigit() and len(value) == 11 and value.startswith("09")):
            raise serializers.ValidationError("شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.")
        return value    


