"""The Financier RPG — Real-Time Market Simulation Server."""
import asyncio
import json
from contextlib import asynccontextmanager

from typing import Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from engine.simulation import GameLoop

game_loop: Optional[GameLoop] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global game_loop
    game_loop = GameLoop()
    game_loop.create_game("default")
    asyncio.create_task(game_loop.run())
    yield
    game_loop.stop()


app = FastAPI(title="The Financier RPG — Simulation", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    game_loop.connections.add(websocket)

    await game_loop.broadcast_state(websocket)

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                message = json.loads(raw)
                await game_loop.handle_message(message, websocket)
            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({
                    "type": "error", "payload": {"message": "Invalid JSON"},
                }))
    except WebSocketDisconnect:
        pass
    finally:
        game_loop.connections.discard(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
