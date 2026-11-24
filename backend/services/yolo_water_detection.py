"""
RiverGuard AI - YOLO11 Water Segmentation Service
Integrates Ultralytics YOLO11 Segmentation with OpenCV, NumPy, and Pillow
for automated river water surface segmentation, contour extraction, and waterline detection.
"""

import os
import cv2
import numpy as np
from pathlib import Path
from backend.config import Config

# Global singleton model cache
_YOLO_MODEL = None

def get_yolo_model():
    """Lazily loads and caches the YOLO11 segmentation model."""
    global _YOLO_MODEL
    if _YOLO_MODEL is None:
        try:
            from ultralytics import YOLO
            model_path = Path(Config.BASE_DIR) / 'yolo11n-seg.pt'
            if not model_path.exists():
                # Check root directory
                model_path = Path('yolo11n-seg.pt')
            
            _YOLO_MODEL = YOLO(str(model_path) if model_path.exists() else 'yolo11n-seg.pt')
        except Exception as e:
            print(f"[YOLO11 Warning] Could not load YOLO11 model: {e}")
            _YOLO_MODEL = None
    return _YOLO_MODEL

def segment_water_yolo11(img_bgr, prep_data):
    """
    Performs water body segmentation using YOLO11 Segmentation combined with
    OpenCV morphological spatial analysis.
    
    Args:
        img_bgr: OpenCV BGR image matrix
        prep_data: Dictionary of preprocessed representations (HSV, LAB, dimensions)
        
    Returns:
        dict containing:
            - water_mask: 2D uint8 binary mask (0 or 255)
            - waterline_y: int or None (pixel Y coordinate of primary waterline)
            - waterline_coords: list of (x, y) coordinates along the water boundary
            - coverage_ratio: float (ratio of water surface area to total image)
            - yolo_detected: bool
            - instances_count: int
            - model_info: str
            - confidence: float (0.0 to 100.0)
    """
    h, w = prep_data['height'], prep_data['width']
    total_px = h * w
    resized_img = prep_data.get('resized', img_bgr)
    
    model = get_yolo_model()
    yolo_mask = np.zeros((h, w), dtype=np.uint8)
    instances_count = 0
    yolo_detected = False
    model_confidence = 85.0
    
    if model is not None:
        try:
            # Run YOLO11 segmentation inference
            results = model.predict(source=resized_img, conf=0.15, verbose=False)
            if results and len(results) > 0 and results[0].masks is not None:
                instances_count = len(results[0].masks)
                masks_data = results[0].masks.data.cpu().numpy() # [N, H_mask, W_mask]
                
                for i in range(len(masks_data)):
                    m = masks_data[i]
                    m_resized = cv2.resize((m * 255).astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST)
                    yolo_mask = cv2.bitwise_or(yolo_mask, m_resized)
                
                if np.sum(yolo_mask > 0) > 0:
                    yolo_detected = True
                    conf_scores = results[0].boxes.conf.cpu().numpy() if results[0].boxes is not None else []
                    if len(conf_scores) > 0:
                        model_confidence = float(np.mean(conf_scores) * 100.0)
        except Exception as e:
            print(f"[YOLO11 Segmentation Error] Inference failed: {e}")
            yolo_detected = False

    # Extract spectral & texture water features using OpenCV
    hsv = prep_data['hsv']
    lab = prep_data['lab']
    gray = prep_data['gray']
    
    # 1. Clear / Blue / Cyan water
    mask_blue = (hsv[:, :, 0] >= 75) & (hsv[:, :, 0] <= 140) & (hsv[:, :, 1] >= 18) & (hsv[:, :, 2] >= 25)
    # 2. River green / murky sediment water
    mask_green = (hsv[:, :, 0] >= 25) & (hsv[:, :, 0] < 75) & (hsv[:, :, 1] >= 16) & (hsv[:, :, 2] >= 25)
    # 3. Alluvial silt / sunset reflection
    b, g, r = prep_data['resized'][:, :, 0], prep_data['resized'][:, :, 1], prep_data['resized'][:, :, 2]
    mask_muddy = (hsv[:, :, 0] >= 5) & (hsv[:, :, 0] < 35) & (hsv[:, :, 1] >= 18) & (hsv[:, :, 2] >= 25) & ((r.astype(int) - g.astype(int)) <= 30)
    
    # Exclude foliage
    is_foliage = (g > b + 25) & (g > r + 15) & (hsv[:, :, 1] > 45)
    color_water = (mask_blue | mask_green | mask_muddy) & (~is_foliage)
    
    # Exclude sky region
    y_idx = np.arange(h)[:, None]
    is_sky = (y_idx < int(h * 0.38)) & (((b > 175) & (b > r + 35)) | (hsv[:, :, 2] > 230))
    color_water[is_sky] = False
    
    color_mask_u8 = (color_water.astype(np.uint8) * 255)
    
    # Fuse YOLO11 segmentation mask with OpenCV multi-spectral mask
    if yolo_detected and np.sum(yolo_mask > 0) > (total_px * 0.05):
        # Deep learning segmentation with morphological fusion
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
        yolo_dilated = cv2.dilate(yolo_mask, kernel, iterations=1)
        fused_water = cv2.bitwise_or(yolo_mask, cv2.bitwise_and(color_mask_u8, yolo_dilated))
    else:
        # Classical multi-color space water segmentation
        fused_water = color_mask_u8

    # Morphological cleanup
    kernel_clean = cv2.getStructuringElement(cv2.MORPH_RECT, (9, 7))
    cleaned = cv2.morphologyEx(fused_water, cv2.MORPH_OPEN, kernel_clean)
    cleaned = cv2.morphologyEx(cleaned, cv2.MORPH_CLOSE, kernel_clean)

    # Connected component analysis: select primary water body
    num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(cleaned, connectivity=8)
    best_area = 0
    final_water_mask = np.zeros((h, w), dtype=np.uint8)
    
    for lbl in range(1, num_labels):
        area = stats[lbl, cv2.CC_STAT_AREA]
        top = stats[lbl, cv2.CC_STAT_TOP]
        bottom = top + stats[lbl, cv2.CC_STAT_HEIGHT]
        
        # River water bodies normally extend into the lower half of field cameras
        if bottom >= int(h * 0.50) and area > (total_px * 0.05):
            if area > best_area:
                best_area = area
                final_water_mask = (labels == lbl).astype(np.uint8) * 255

    if best_area == 0:
        # Fallback to largest detected component
        for lbl in range(1, num_labels):
            area = stats[lbl, cv2.CC_STAT_AREA]
            if area > best_area:
                best_area = area
                final_water_mask = (labels == lbl).astype(np.uint8) * 255

    coverage_ratio = float(best_area) / float(total_px)

    # Extract waterline coordinates (top boundary of water mask across width)
    waterline_y = None
    waterline_coords = []
    
    if best_area > 0:
        step = max(1, w // 80)
        y_samples = []
        for x in range(0, w, step):
            col = final_water_mask[:, x]
            water_pixels = np.where(col > 0)[0]
            if len(water_pixels) > 0:
                y_top = int(water_pixels[0])
                # Exclude extreme top artifacts
                if y_top > int(h * 0.05):
                    y_samples.append(y_top)
                    waterline_coords.append((x, y_top))
                    
        if len(y_samples) >= 5:
            # Use median with outlier rejection for robust waterline location
            q25, q75 = np.percentile(y_samples, [25, 75])
            iqr = q75 - q25
            filtered_y = [y for y in y_samples if (q25 - 1.5 * iqr) <= y <= (q75 + 1.5 * iqr)]
            waterline_y = int(np.median(filtered_y if len(filtered_y) > 0 else y_samples))
        elif len(y_samples) > 0:
            waterline_y = int(np.median(y_samples))

    return {
        'water_mask': final_water_mask,
        'waterline_y': waterline_y,
        'waterline_coords': waterline_coords,
        'coverage_ratio': round(coverage_ratio, 4),
        'yolo_detected': yolo_detected,
        'instances_count': instances_count,
        'model_info': 'YOLO11 Segmentation (Ultralytics) + OpenCV Morphological Refinement',
        'confidence': round(min(98.5, max(60.0, model_confidence if yolo_detected else 82.0 + coverage_ratio * 15.0)), 1)
    }
