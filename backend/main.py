from typing import AsyncGenerator
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import StreamingResponse
import asyncio
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)

@app.get("/")
def read_root():
    return {"Hello": "world"}

# Streaming response for GET request
async def stream_response() -> AsyncGenerator[str, None]:
    for i in range(10):
        yield f"Chunk {i}\n"
        await asyncio.sleep(1)  # Simulate delay

@app.get("/stream")
def get_stream():
    return StreamingResponse(stream_response(), media_type="text/plain")

# Streaming response for POST request
async def process_file(text: str):
    yield f"Received file: {text}\n"
    for chunk in text:
        yield chunk
        await asyncio.sleep(0.5)  # Simulate processing delay

@app.post("/upload")
async def upload_file(text: str):
    return StreamingResponse(process_file(text), media_type="text/plain")
