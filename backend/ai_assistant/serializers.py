from rest_framework import serializers


class AISummarySerializer(serializers.Serializer):

    notes = serializers.CharField(
        min_length=10,
        max_length=8000
    )

    confirm_deidentified = serializers.BooleanField()

    def validate_confirm_deidentified(self, value):

        if not value:
            raise serializers.ValidationError(
                "Please remove patient-identifying information before using AI."
            )

        return value