
from rest_framework import serializers
from .models import DoctorProfile
from django.db import transaction
from accounts.models import User

class DoctorProfileSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    first_name = serializers.CharField(
        source='user.first_name',
        read_only=True
    )

    last_name = serializers.CharField(
        source='user.last_name',
        read_only=True
    )

    phone = serializers.CharField(
        source='user.phone',
        read_only=True
    )

    class Meta:
        model = DoctorProfile

        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'specialization',
            'qualification',
            'experience_years',
            'consultation_fee',
            'license_number',
            'bio',
            'is_available',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'created_at',
            'updated_at',
        ]


class DoctorCreateSerializer(serializers.Serializer):

    # User Information
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)

    phone = serializers.CharField(
        max_length=15,
        required=False,
        allow_blank=True
    )

    # Doctor Professional Information
    specialization = serializers.CharField(max_length=100)
    qualification = serializers.CharField(max_length=150)

    experience_years = serializers.IntegerField(min_value=0)

    consultation_fee = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=0
    )

    license_number = serializers.CharField(max_length=50)
    bio = serializers.CharField(required=False, allow_blank=True)

    is_available = serializers.BooleanField(default=True)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "This username already exists."
            )
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "This email already exists."
            )
        return value

    def validate_license_number(self, value):
        if DoctorProfile.objects.filter(
            license_number=value
        ).exists():
            raise serializers.ValidationError(
                "This license number already exists."
            )
        return value

    @transaction.atomic
    def create(self, validated_data):

        # Create Doctor User
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            phone=validated_data.get('phone'),
            role='doctor'
        )

        # Create Doctor Profile
        doctor = DoctorProfile.objects.create(
            user=user,
            specialization=validated_data['specialization'],
            qualification=validated_data['qualification'],
            experience_years=validated_data['experience_years'],
            consultation_fee=validated_data['consultation_fee'],
            license_number=validated_data['license_number'],
            bio=validated_data.get('bio', ''),
            is_available=validated_data.get('is_available', True)
        )

        return doctor
