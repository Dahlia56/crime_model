import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
import xgboost as xgb
from sklearn.metrics import accuracy_score, f1_score, classification_report
import joblib
import os

def load_data(path: str):
    """Load feature-engineered dataset."""
    return pd.read_csv("data/processed/mpumalanga_features.csv")

def train_and_evaluate_models(df: pd.DataFrame, model_path: str, cv_folds: int = 5, split_type: str = "random"):
    """
    Train multiple models with cross-validation and save the best model.
    
    split_type:
        - "random": random stratified split
        - "time": train on early years, test on latest year
    """
    
    # Features/target
    X = df.drop(columns=["hotspot", "Station", "Province", "Category"], errors="ignore")
    y = df["target"]
    



    # --- Split method ---
    if split_type == "random":
        # Standard stratified random split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

    elif split_type == "time":
        # Detect year columns
        year_cols = [col for col in X.columns if "-" in col]

        if not year_cols:
            raise ValueError("No year columns found for time-based split.")

        # Latest year = test, others = train
        latest_year = max(year_cols)
        train_years = [c for c in year_cols if c != latest_year]

        X_train = X[train_years + [c for c in X.columns if c not in year_cols]]
        X_test = X[[latest_year] + [c for c in X.columns if c not in year_cols]]
        y_train, y_test = y, y  # same labels, but aligned with split

        print(f"⏳ Time-based split: training on {len(train_years)} years, testing on {latest_year}")

    else:
        raise ValueError("Invalid split_type. Use 'random' or 'time'.")

    # --- Define candidate models ---
    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, class_weight="balanced"),
        "Random Forest": RandomForestClassifier(n_estimators=200, random_state=42, class_weight="balanced"),
        "Gradient Boosting": GradientBoostingClassifier(),
        "Support Vector Machine": SVC(probability=True, class_weight="balanced"),
        "XGBoost": xgb.XGBClassifier(eval_metric="logloss", use_label_encoder=False)
    }

    results = {}

    for name, model in models.items():
        # Cross-validation scores (only if random split, since time split is not cross-validated)
        if split_type == "random":
            f1_scores = cross_val_score(model, X_train, y_train, cv=cv_folds, scoring="f1")
            acc_scores = cross_val_score(model, X_train, y_train, cv=cv_folds, scoring="accuracy")

            results[name] = {
                "CV Mean Accuracy": acc_scores.mean(),
                "CV Mean F1-score": f1_scores.mean()
            }

            print(f"\n{name} - Cross-Validation Results ({cv_folds} folds):")
            print(f"Accuracy: {acc_scores.mean():.3f} ± {acc_scores.std():.3f}")
            print(f"F1-score: {f1_scores.mean():.3f} ± {f1_scores.std():.3f}")

        else:
            results[name] = {"CV Mean Accuracy": None, "CV Mean F1-score": None}

    # Pick best model (F1 if available, else default to Random Forest for time split)
    if split_type == "random":
        best_model_name = max(results, key=lambda m: results[m]["CV Mean F1-score"])
    else:
        best_model_name = "Random Forest"

    best_model = models[best_model_name]

    # Train on training set
    best_model.fit(X_train, y_train)

    # Predict on test set
    y_pred = best_model.predict(X_test)

    print(f"\n✅ Best model: {best_model_name}")
    print(classification_report(y_test, y_pred))

    # Save best model
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    joblib.dump(best_model, model_path)

    print(f"💾 Saved best model ({best_model_name}) to {model_path}")

    # Save CV results if random split
    if split_type == "random":
        results_df = pd.DataFrame(results).T
        results_df.to_csv("reports/metrics/model_cv_results.csv")
        print("📊 Cross-validation results saved to reports/metrics/model_cv_results.csv")

    return results, best_model_name


if __name__ == "__main__":
    df = load_data("data/processed/mpumalanga_features.csv")
    # Change split_type to "time" if you want time-based evaluation
    results, best_model = train_and_evaluate_models(df, "models/best_model.pkl", cv_folds=5, split_type="random")
