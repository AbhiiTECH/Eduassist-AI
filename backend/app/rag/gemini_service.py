import os
import logging
from typing import Dict, Any, Optional
from app.core.config import settings

logger = logging.getLogger("EduAssist.GeminiService")

class GeminiService:
    def __init__(self):
        self.model_name = "gemini-3.6-flash"

    def get_api_key(self) -> str:
        """Fetches up-to-date API key from environment or config."""
        return os.getenv("GEMINI_API_KEY") or settings.GEMINI_API_KEY or ""

    def generate_response(self, prompt: str, fallback_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Executes Google Gemini API text generation using google.genai SDK with gemini-3.6-flash.
        """
        api_key = self.get_api_key()
        if not api_key or api_key in ["YOUR_GEMINI_API_KEY", ""]:
            logger.warning("[GeminiService] API key missing or unconfigured. Using grounded fallback engine.")
            return {
                "success": False,
                "answer": fallback_text or "Information processed from institutional knowledge base.",
                "reason": "api_key_missing"
            }

        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)

            config = types.GenerateContentConfig(
                temperature=0.2,
                top_p=0.9,
                max_output_tokens=800
            )

            response = client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=config
            )

            if response and hasattr(response, "text") and response.text:
                cleaned_answer = response.text.strip()
                return {
                    "success": True,
                    "answer": cleaned_answer,
                    "reason": "success"
                }
            else:
                logger.error("[GeminiService] Received empty or blocked response from Gemini API.")
                return {
                    "success": False,
                    "answer": fallback_text or "Received empty response from AI engine.",
                    "reason": "empty_response"
                }

        except Exception as e:
            err_msg = str(e)
            if "API_KEY_INVALID" in err_msg or "API key not valid" in err_msg:
                logger.error(f"[GeminiService] Invalid Google Gemini API Key.")
                return {
                    "success": False,
                    "answer": fallback_text or "Your Google Gemini API Key is invalid. Please update GEMINI_API_KEY in backend/.env with a valid key starting with 'AIzaSy...'.",
                    "reason": "api_key_invalid"
                }
            logger.error(f"[GeminiService] Error invoking Gemini API ({self.model_name}): {err_msg}")
            return {
                "success": False,
                "answer": fallback_text or f"System error invoking AI engine: {err_msg}",
                "reason": "model_invocation_error"
            }

gemini_service_instance = GeminiService()
