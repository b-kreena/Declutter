"""YOLO object detection using default pretrained weights."""

from __future__ import annotations

from typing import Any

import cv2
import numpy as np
from ultralytics import YOLO

DEFAULT_MODEL = "yolov8n.pt"

# Consistent accent palette for detected class chips
PALETTE = [
    "#FF6B6B", "#4ECDC4", "#FFE66D", "#A78BFA", "#5AC8FA",
    "#F472B6", "#34D399", "#FB923C", "#818CF8", "#FBBF24",
]


def _color_for_class(name: str) -> str:
    return PALETTE[hash(name) % len(PALETTE)]


class DeclutterDetector:
    def __init__(self) -> None:
        self._model = YOLO(DEFAULT_MODEL)
        self.model_name = DEFAULT_MODEL

    def detect(self, image_bytes: bytes, conf: float = 0.25) -> dict[str, Any]:
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Could not decode image")

        height, width = image.shape[:2]
        results = self._model.predict(image, conf=conf, verbose=False)

        detections: list[dict[str, Any]] = []
        for result in results:
            boxes = result.boxes
            if boxes is None:
                continue
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                confidence = float(box.conf[0])
                class_id = int(box.cls[0])
                class_name = result.names[class_id]

                detections.append(
                    {
                        "id": len(detections),
                        "category": class_name,
                        "label": class_name,
                        "confidence": round(confidence, 3),
                        "bbox": {
                            "x1": round(x1, 1),
                            "y1": round(y1, 1),
                            "x2": round(x2, 1),
                            "y2": round(y2, 1),
                        },
                        "color": _color_for_class(class_name),
                    }
                )

        categories: dict[str, dict[str, Any]] = {}
        for det in detections:
            cat = det["category"]
            if cat not in categories:
                categories[cat] = {
                    "name": cat,
                    "color": det["color"],
                    "count": 0,
                    "items": [],
                }
            categories[cat]["count"] += 1
            categories[cat]["items"].append(det)

        return {
            "image_width": width,
            "image_height": height,
            "detections": detections,
            "categories": list(categories.values()),
            "total_count": len(detections),
            "model": self.model_name,
        }


_detector: DeclutterDetector | None = None


def get_detector() -> DeclutterDetector:
    global _detector
    if _detector is None:
        _detector = DeclutterDetector()
    return _detector
