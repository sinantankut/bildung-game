"""The Financier RPG — FastAPI backend."""
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import TurnRequest, TurnResponse
from prompt_builder import build_system_prompt, build_user_message
from llm_client import call_llm

app = FastAPI(title="The Financier RPG")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/turn", response_model=TurnResponse)
async def take_turn(request: TurnRequest):
    try:
        system_prompt = build_system_prompt(request.state, request.choice)
        user_message = build_user_message(request.choice)
        response = call_llm(system_prompt, user_message)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
