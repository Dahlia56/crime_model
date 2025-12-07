from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np

app = FastAPI()

# Allow frontend to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
with open("random_forest_(class_weights).joblib", "rb") as f:
    model = joblib.load(f)

# Class names (adjust as per your model)
class_names = ["Low Risk", "High Risk"]

# Mapping from human-friendly category names to encoded values
category_map = {
    "All theft not mentioned elsewhere": 0,
    "Arson": 1,
    "Assault with the intent to inflict grievous bodily harm": 2,
    "Attempted murder": 3,
    "Bank robbery": 4,
    "Burglary at non-residential premises": 5,
    "Burglary at residential premises": 6,
    "Carjacking": 7,
    "Commercial crime": 8,
    "Common assault": 9,
    "Common robbery": 10,
    "Driving under the influence of alcohol or drugs": 11,
    "Drug-related crime": 12,
    "Illegal possession of firearms and ammunition": 13,
    "Malicious damage to property": 14,
    "Murder": 15,
    "Robbery at non-residential premises": 16,
    "Robbery at residential premises": 17,
    "Robbery of cash in transit": 18,
    "Robbery with aggravating circumstances": 19,
    "Sexual Offences": 20,
    "Sexual offences as result of police action": 21,
    "Shoplifting": 22,
    "Stock-theft": 23,
    "Theft of motor vehicle and motorcycle": 24,
    "Theft out of or from motor vehicle": 25,
    "Truck hijacking": 26
}


@app.post("/predict")
def predict(payload: dict):
    """
    Expects payload:
    {
        "category": str,  # human-readable name
        "location_x": float,
        "location_y": float,
        "year": int,
        "crime_diversity": float
    }
    Returns: {"prediction": index, "class_name": str}
    """
    try:
        category_name = payload["category"]
        category_encoded = category_map.get(category_name)
        if category_encoded is None:
            return {"error": f"Invalid category: {category_name}"}

        features = [
            category_encoded,
            payload["location_x"],
            payload["location_y"],
            payload["year"],
            payload["crime_diversity"]
        ]
    except KeyError as e:
        return {"error": f"Missing feature: {e}"}

    features_array = np.array(features).reshape(1, -1)
    pred_index = int(model.predict(features_array)[0])
    pred_class = class_names[pred_index] if pred_index < len(class_names) else "Unknown"

    # Optional: return prediction probabilities
    pred_prob = model.predict_proba(features_array)[0]

    return {
        "prediction": pred_index,
        "class_name": pred_class,
        "probabilities": pred_prob.tolist()
    }
