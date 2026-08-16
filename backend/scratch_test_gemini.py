import os
from app.core.config import settings

def test_direct_gemini_generation():
    api_key = os.getenv("GEMINI_API_KEY") or settings.GEMINI_API_KEY or ""
    if not api_key or api_key == "YOUR_GEMINI_API_KEY":
        print("Error: GEMINI_API_KEY is not configured in environment or .env file.")
        return False

    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents="Reply exactly: GEMINI API IS WORKING"
        )
        if response and hasattr(response, "text"):
            output_text = response.text.strip()
            print("Direct Gemini Generation Output:")
            print(output_text)
            return output_text == "GEMINI API IS WORKING"
        else:
            print("No text received from Gemini API.")
            return False
    except Exception as e:
        print(f"Direct Gemini Test Error: {e}")
        return False

if __name__ == "__main__":
    test_direct_gemini_generation()
