from google import genai
from django.conf import settings


class AIServiceError(Exception):
    pass


def generate_clinical_summary(notes):

    if not settings.GEMINI_API_KEY:
        raise AIServiceError("Gemini API Key is not configured.")

    if not notes or len(notes.strip()) < 10:
        raise AIServiceError("Please provide sufficient clinical notes.")

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    prompt = f"""
    You are a clinical documentation assistant.

    Summarize the following doctor-provided clinical notes.

    Instructions:
    1. Use clear and professional English.
    2. Organize the summary into headings.
    3. Include only information present in the notes.
    4. Do not invent patient information.
    5. Do not provide new diagnoses or treatment recommendations.
    6. Mention when information is not available.
    7. The doctor must review the generated summary.

    Clinical Notes:
    {notes}
    """

    try:
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt
        )

        if not response.text:
            raise AIServiceError("AI returned an empty response.")

        return response.text.strip()

    except AIServiceError:
        raise

    except Exception as error:
        print(
            f"Gemini Error: {type(error).__name__}: {error}"
        )

        raise AIServiceError(
            "Unable to generate summary. Please try again."
        ) from error