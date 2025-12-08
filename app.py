from fastapi import FastAPI, HTTPException
import joblib
import numpy as np

app = FastAPI()

with open("random_forest_(class_weights).joblib", "rb") as f:
    model = joblib.load(f)

EXPECTED_FEATURES = model.n_features_in_
print("Model expects:", EXPECTED_FEATURES)

@app.post("/predict")
def predict(payload: dict):
    features = payload.get("features")

    if features is None:
        raise HTTPException(status_code=400, detail="Missing 'features'")

    if len(features) != EXPECTED_FEATURES:
        raise HTTPException(
            status_code=400,
            detail=f"Expected {EXPECTED_FEATURES} features, but got {len(features)}"
        )

    features_np = np.array(features).reshape(1, -1)
    prediction = model.predict(features_np).tolist()

    return {"prediction": prediction}
