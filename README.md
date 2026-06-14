# Kloris 🌱

Kloris is a machine learning project for classifying plant diseases using a Convolutional Neural Network (CNN). The project currently classifies leaf images into three categories: **Early Blight**, **Late Blight**, and **Healthy**.

It includes a Jupyter notebook for training the deep learning model and a fast, modern API backend built with FastAPI to serve predictions.

## Project Structure

- `training.ipynb`: The Jupyter notebook containing the dataset processing, data augmentation, CNN model architecture, and training pipeline.
- `api/main.py`: The FastAPI server that loads the trained `.keras` model and exposes endpoints for inference.
- `api/requirements.txt`: The Python dependencies required to run the API.

## Setup & Installation

It is recommended to run this project in an isolated Python environment. If you are on an Apple Silicon Mac (M1/M2/M3), use Conda with Python 3.11 for native TensorFlow support.

1. **Clone the repository**
   ```bash
   git clone https://github.com/Parav29/kloris.git
   cd kloris/api
   ```

2. **Create and activate a Conda environment**
   ```bash
   conda create -n kloris_env python=3.11
   conda activate kloris_env
   ```

3. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## Running the API

Ensure your trained model is saved as `1.keras` in a `models` directory located at the root of the project.

Navigate to the `api` folder and start the server using Uvicorn:
```bash
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`. You can view the interactive API documentation at `http://localhost:8000/docs`.

## API Endpoints

### 1. Health Check (`/ping`)
- **Method**: `GET`
- **Description**: Returns a simple message to verify the server is running.

### 2. Predict Disease (`/predict`)
- **Method**: `POST`
- **Body Format**: `multipart/form-data`
- **Parameter**: `file` (Upload an image of a leaf)
- **Response**: Returns a JSON object with the predicted disease `class` and the `confidence` score (between 0.0 and 1.0).
