from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from accounts.permissions import IsDoctor

from .serializers import AISummarySerializer
from .services import generate_clinical_summary, AIServiceError


class AISummaryAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsDoctor
    ]

    def post(self, request):

        serializer = AISummarySerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        notes = serializer.validated_data['notes']

        try:
            summary = generate_clinical_summary(notes)

            return Response(
                {
                    "message": "AI summary generated successfully!",
                    "summary": summary,
                    "review_required": True
                },
                status=status.HTTP_200_OK
            )

        except AIServiceError:
            return Response(
                {
                    "error": "Unable to generate AI summary. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )