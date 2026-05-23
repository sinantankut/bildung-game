"""DeepSeek API client wrapper. Uses OpenAI-compatible interface."""
import json
import os
from dotenv import load_dotenv
from openai import OpenAI
from models import TurnResponse

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))


def get_client() -> OpenAI:
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if not api_key:
        raise RuntimeError("DEEPSEEK_API_KEY environment variable not set")
    return OpenAI(
        api_key=api_key,
        base_url="https://api.deepseek.com",
    )


SYSTEM_PROMPT_ROLE = "system"
USER_ROLE = "user"


def call_llm(system_prompt: str, user_message: str, model: str = "deepseek-chat") -> TurnResponse:
    client = get_client()
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": SYSTEM_PROMPT_ROLE, "content": system_prompt},
            {"role": USER_ROLE, "content": user_message},
        ],
        temperature=0.8,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )
    raw = response.choices[0].message.content
    if raw is None:
        raise RuntimeError("LLM returned empty response")
    data = json.loads(raw)
    return TurnResponse(**data)
