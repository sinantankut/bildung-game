from fastapi import FastAPI

app = FastAPI(title="The Financier RPG")


@app.get("/health")
async def health():
    return {"status": "ok"}
