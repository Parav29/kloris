from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from io import BytesIO
from PIL import Image
import tensorflow as tf
import os
import requests

app = FastAPI()

# ---------------------------------------------------------------
# CORS — allow your deployed frontend + local dev
# ---------------------------------------------------------------
origins = [
    "http://localhost",
    "http://localhost:3000",
    "*",  # allow all origins in production (tighten to your Render frontend URL later)
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------
# Model loading
# The model file is NOT committed to git (it's large).
# On Render, it is downloaded at startup from MODEL_URL env var.
# Locally, it is loaded from ../models/1.keras if it exists.
# ---------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LOCAL_MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "1.keras")
RENDER_MODEL_PATH = "/tmp/model.keras"

MODEL_URL = os.environ.get("MODEL_URL", "")  # set this on Render dashboard


def download_model(url: str, dest: str):
    """Download model file from a public URL."""
    print(f"Downloading model from {url} ...")
    r = requests.get(url, stream=True)
    r.raise_for_status()
    with open(dest, "wb") as f:
        for chunk in r.iter_content(chunk_size=8192):
            f.write(chunk)
    print("Model downloaded successfully.")


def load_model():
    # On Render: download from MODEL_URL env var
    if MODEL_URL:
        if not os.path.exists(RENDER_MODEL_PATH):
            download_model(MODEL_URL, RENDER_MODEL_PATH)
        model_path = RENDER_MODEL_PATH
    # Locally: use the model file from the models/ folder
    elif os.path.exists(LOCAL_MODEL_PATH):
        model_path = LOCAL_MODEL_PATH
    else:
        raise FileNotFoundError(
            "No model found. Set MODEL_URL env var (for Render) or place model at models/1.keras (locally)."
        )

    print(f"Loading model from {model_path} ...")
    model = tf.keras.models.load_model(model_path)
    print("Model loaded.")
    return model


MODEL = load_model()
CLASS_NAMES = ["Early Blight", "Late Blight", "Healthy"]


@app.get("/ping")
async def ping():
    return "Hello, I am alive"


def read_file_as_image(data) -> np.ndarray:
    image = np.array(Image.open(BytesIO(data)).convert("RGB"))
    return image


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    image = read_file_as_image(await file.read())
    img_batch = np.expand_dims(image, 0)

    predictions = MODEL.predict(img_batch)
    predicted_class = CLASS_NAMES[np.argmax(predictions[0])]
    confidence = float(np.max(predictions[0]))

    return {
        "class": predicted_class,
        "confidence": confidence,
    }


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
