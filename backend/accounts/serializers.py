from django.db import transaction
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import User
from patients.models import PatientProfile


class PatientRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        validators=[validate_password]
    )

    date_of_birth = serializers.DateField(
        required=False,
        allow_null=True
    )

    gender = serializers.ChoiceField(
        choices=PatientProfile.GENDER_CHOICES,
        required=False,
        allow_blank=True
    )

    blood_group = serializers.CharField(
        required=False,
        allow_blank=True
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    emergency_contact = serializers.CharField(
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User

        fields = [
            'username',
            'email',
            'password',
            'first_name',
            'last_name',
            'phone',
            'date_of_birth',
            'gender',
            'blood_group',
            'address',
            'emergency_contact',
        ]

    @transaction.atomic
    def create(self, validated_data):

        profile_data = {
            'date_of_birth': validated_data.pop('date_of_birth', None),
            'gender': validated_data.pop('gender', ''),
            'blood_group': validated_data.pop('blood_group', ''),
            'address': validated_data.pop('address', ''),
            'emergency_contact': validated_data.pop(
                'emergency_contact', ''
            ),
        }

        password = validated_data.pop('password')

        user = User.objects.create_user(
            **validated_data,
            password=password,
            role='patient'
        )

        PatientProfile.objects.create(
            user=user,
            **profile_data
        )

        return user

    def to_representation(self, instance):

        profile = instance.patient_profile

        return {
            'username': instance.username,
            'email': instance.email,
            'first_name': instance.first_name,
            'last_name': instance.last_name,
            'phone': instance.phone,
            'date_of_birth': profile.date_of_birth,
            'gender': profile.gender,
            'blood_group': profile.blood_group,
            'address': profile.address,
            'emergency_contact': profile.emergency_contact,
        }