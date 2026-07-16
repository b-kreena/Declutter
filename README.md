# Declutter — Your Organization Solution

A modern web app that helps you find items in cluttered spaces using YOLO object detection. Take a photo of your desk, room, or any messy area — Declutter detects and labels objects so you can search, filter, and locate what you need.

Built for **SDET 102 Final Project** by Kreena Bhatt.

## Features

- **Upload or webcam capture** — scan any cluttered space
- **YOLOv8 detection** — uses default pretrained COCO weights (`yolov8n.pt`)
- **Interactive overlay** — bounding boxes drawn on the image with confidence scores
- **Right panel drawer** — browse all detected items with category toggles
- **Search bar** — quickly find specific items (e.g. "book", "cup", "laptop")
- **Category filters** — show/hide detected classes with one click
- **Item highlighting** — click an item to spotlight it on the image
- **Liquid glass UI** — Apple-inspired frosted glass design

## Project Structure

```
SDET102-Final/
├── backend/           # FastAPI + Ultralytics YOLO
│   ├── main.py
│   ├── detector.py
│   └── requirements.txt
├── frontend/          # React + Vite
└── README.md
```

## Quick Start

### 1. Backend (Python)

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

On first run, YOLOv8n weights download automatically (~6 MB).

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

Or double-click `start-backend.bat` and `start-frontend.bat` on Windows.

## Detected Classes

The app uses YOLOv8's default COCO-trained weights, which recognize 80 common object types including:

- **Desk/clutter**: book, laptop, mouse, keyboard, cell phone, scissors, cup, bottle
- **Kitchen**: bowl, fork, knife, spoon, wine glass
- **General**: chair, clock, backpack, remote, and more

Search and category filters work on whatever classes YOLO detects in your photo.

## API Endpoints

| Method | Path          | Description              |
|--------|---------------|--------------------------|
| GET    | `/api/health` | Server status + model info |
| POST   | `/api/detect` | Upload image, get detections |

## Tech Stack

| Layer    | Technology                    |
|----------|-------------------------------|
| Frontend | React 19, Vite, Canvas API    |
| Backend  | FastAPI, Ultralytics YOLOv8   |
| Vision   | OpenCV, NumPy                 |
| Styling  | CSS liquid glass              |

## License

Academic project — SDET 102, 2026.
