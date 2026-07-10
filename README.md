# Kloris 🌱

Kloris is a machine learning project for classifying potato plant diseases using a Convolutional Neural Network (CNN). It classifies leaf images into three categories: **Early Blight**, **Late Blight**, and **Healthy**.

The project includes a Jupyter notebook for training the model, a FastAPI backend for serving predictions, and a React frontend — all deployable to the cloud.

---

## Project Structure

```
Kloris/
├── api/                  # FastAPI backend
│   ├── main.py           # Prediction server (loads model, exposes /predict)
│   └── requirements.txt  # Python dependencies
├── frontend/             # React web app
│   └── src/home.js       # Main UI with image upload & prediction display
├── models/               # Trained model weights (not committed to git)
│   └── 1.keras
├── potato-disease-classification-model-using-image-data-generator.ipynb
│                         # Model training notebook (ImageDataGenerator)
├── training.ipynb        # Alternate training notebook
├── render.yaml           # Render deployment config
└── README.md
```

---

## Local Setup

### Prerequisites
- Python 3.11 (Apple Silicon Mac: use a native arm64 environment)
- Node.js 18+
- The trained model file (`1.keras` or `potatoes.h5`)

### 1. Clone the repo
```bash
git clone https://github.com/Parav29/kloris.git
cd kloris
```

### 2. Set up the Python backend
```bash
cd api
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Place your trained model
Put your trained `1.keras` file at `models/1.keras` (relative to the project root).

### 4. Start the backend
```bash
uvicorn main:app --reload
```
API available at `http://localhost:8000`. Docs at `http://localhost:8000/docs`.

### 5. Start the frontend
```bash
cd frontend
npm install
npm run start
```
Frontend available at `http://localhost:3000`.

---

## Training the Model

1. Install `split-folders`:
   ```bash
   pip install split-folders
   ```
2. Split the PlantVillage dataset:
   ```bash
   splitfolders --ratio 0.7 0.1 0.2 --output dataset -- ./PlantVillage
   ```
3. Open and run `potato-disease-classification-model-using-image-data-generator.ipynb`.
4. The final cell saves the model to `models/1.keras` and `potatoes.h5`.

---

## Cloud Deployment (Render)

The backend is deployed as a **Render Web Service**. The model file is not stored in the repository — it is hosted on **GitHub Releases** and downloaded automatically at server startup via the `MODEL_URL` environment variable.

### Step 1 — Host the model on GitHub Releases

1. Go to your GitHub repo → **Releases** → **Draft a new release**
2. Tag it `v1.0`, title it `Trained Model`
3. Drag and drop `potatoes.h5` into the assets section
4. Click **Publish release**
5. Right-click the uploaded file → **Copy link address**  
   It will look like:
   ```
   https://github.com/Parav29/kloris/releases/download/v1.0/potatoes.h5
   ```

### Step 2 — Deploy to Render

1. Go to [render.com](https://render.com) → **New Web Service**
2. Connect your GitHub repo (`Parav29/kloris`)
3. Configure:

   | Setting | Value |
   |---|---|
   | Root Directory | `api` |
   | Runtime | Python 3 |
   | Build Command | `pip install -r requirements.txt` |
   | Start Command | `uvicorn main:app --host 0.0.0.0 --port $PORT` |
   | Plan | Free |

4. Under **Environment Variables**, add:
   - **Key:** `MODEL_URL`
   - **Value:** *(your GitHub Releases URL from Step 1)*

5. Click **Create Web Service**

Render will build the service, download the model on first startup, and give you a live URL like:
```
https://kloris-api.onrender.com
```

### Step 3 — Connect the frontend

Update `frontend/.env` with your live Render URL:
```
REACT_APP_API_URL=https://kloris-api.onrender.com/predict
```

> ⚠️ **Note:** On Render's free plan, the service sleeps after 15 minutes of inactivity. The first request after sleeping may take ~30 seconds (cold start). This is normal.

---

## API Endpoints

### `GET /ping`
Health check — returns `"Hello, I am alive"` if the server is running.

### `POST /predict`
Upload a leaf image and receive a disease prediction.

- **Body**: `multipart/form-data` with a field named `file`
- **Response**:
  ```json
  {
    "class": "Early Blight",
    "confidence": 0.9823
  }
  ```

---

## Dataset

[PlantVillage Dataset](https://www.kaggle.com/arjuntejaswi/plant-village) — potato leaf images across 3 classes:
- `Potato___Early_blight`
- `Potato___Late_blight`
- `Potato___healthy`
