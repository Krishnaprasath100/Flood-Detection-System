"""
RiverGuard AI — Machine Learning Flood Risk Classifier (Scikit-learn)

Trains and caches a Scikit-learn RandomForestClassifier on hydrological
state vectors [water_level_m, area_ratio, waterline_rel_height, confidence]
to provide ML-backed flood risk classification & class probability scores
alongside deterministic hydrological thresholds.
"""

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from backend.config import Config

_RF_PIPELINE = None
_CLASSES = ['SAFE', 'WATCH', 'WARNING', 'EMERGENCY']


def _build_training_dataset():
    """
    Generates a calibrated hydrological training dataset covering all 4
    flood severity tiers (SAFE, WATCH, WARNING, EMERGENCY) with realistic
    sensor variance across water level, coverage ratio, waterline height, and confidence.
    """
    rng = np.random.default_rng(42)
    X_rows = []
    y_rows = []

    # Tier 0: SAFE (< 2.0m)
    for _ in range(180):
        lvl = rng.uniform(0.3, 1.95)
        area = np.clip(0.15 + (lvl / 6.0) * 0.45 + rng.normal(0, 0.05), 0.08, 0.55)
        wl_rel = np.clip(0.15 + (lvl / 6.0) * 0.55 + rng.normal(0, 0.04), 0.05, 0.48)
        conf = rng.uniform(72, 98)
        X_rows.append([lvl, area, wl_rel, conf])
        y_rows.append(0)

    # Tier 1: WATCH (2.0m - 3.49m)
    for _ in range(180):
        lvl = rng.uniform(2.0, 3.48)
        area = np.clip(0.30 + (lvl / 6.0) * 0.45 + rng.normal(0, 0.05), 0.25, 0.72)
        wl_rel = np.clip(0.35 + (lvl / 6.0) * 0.45 + rng.normal(0, 0.04), 0.35, 0.68)
        conf = rng.uniform(72, 98)
        X_rows.append([lvl, area, wl_rel, conf])
        y_rows.append(1)

    # Tier 2: WARNING (3.5m - 4.79m)
    for _ in range(180):
        lvl = rng.uniform(3.5, 4.78)
        area = np.clip(0.45 + (lvl / 6.0) * 0.42 + rng.normal(0, 0.05), 0.40, 0.88)
        wl_rel = np.clip(0.55 + (lvl / 6.0) * 0.38 + rng.normal(0, 0.04), 0.52, 0.86)
        conf = rng.uniform(74, 99)
        X_rows.append([lvl, area, wl_rel, conf])
        y_rows.append(2)

    # Tier 3: EMERGENCY (>= 4.8m)
    for _ in range(180):
        lvl = rng.uniform(4.8, 6.2)
        area = np.clip(0.60 + (lvl / 6.0) * 0.35 + rng.normal(0, 0.05), 0.55, 0.98)
        wl_rel = np.clip(0.75 + (lvl / 6.0) * 0.22 + rng.normal(0, 0.03), 0.72, 0.99)
        conf = rng.uniform(75, 99)
        X_rows.append([lvl, area, wl_rel, conf])
        y_rows.append(3)

    return np.array(X_rows, dtype=np.float32), np.array(y_rows, dtype=np.int32)


def get_flood_rf_model():
    """Lazily trains and caches the Scikit-learn RandomForest flood classifier."""
    global _RF_PIPELINE
    if _RF_PIPELINE is None:
        X, y = _build_training_dataset()
        pipe = Pipeline([
            ('scaler', StandardScaler()),
            ('rf', RandomForestClassifier(n_estimators=80, max_depth=8, random_state=42))
        ])
        pipe.fit(X, y)
        _RF_PIPELINE = pipe
    return _RF_PIPELINE


def predict_flood_risk_ml(water_level, area_ratio, waterline_y, image_height, confidence):
    """
    Runs Scikit-learn RandomForest inference to produce ML flood risk class
    and calibrated probability scores across [SAFE, WATCH, WARNING, EMERGENCY].
    """
    model = get_flood_rf_model()
    wl_rel = 1.0 - (float(waterline_y) / max(float(image_height), 1.0)) if waterline_y is not None else float(area_ratio or 0.25)
    # If uncalibrated, use relative fill as proxy strictly for ML probability context (never fabricates meter level)
    lvl_input = float(water_level) if water_level is not None else float(np.clip(wl_rel * 4.2, 0.5, 4.5))

    features = np.array([[lvl_input, float(area_ratio or 0.2), wl_rel, float(confidence or 85.0)]], dtype=np.float32)
    probs = model.predict_proba(features)[0]
    pred_idx = int(np.argmax(probs))

    return {
        'model': 'Scikit-learn RandomForestClassifier (80 trees)',
        'predicted_class': _CLASSES[pred_idx],
        'probabilities': {
            _CLASSES[i]: round(float(probs[i]) * 100.0, 1)
            for i in range(len(_CLASSES))
        },
        'calibrated_input': water_level is not None
    }
