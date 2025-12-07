import pandas as pd
import joblib
import os
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_curve,
    auc
)

def evaluate_model(model_path: str, data_path: str, reports_dir: str = "reports/figures/"):
    """Evaluate a trained model and generate plots."""
    
    # Load model and data
    model = joblib.load(model_path)
    df = pd.read_csv(data_path)

    # Prepare features/target
    X = df.drop(columns=["hotspot", "Station", "Province", "Category"], errors="ignore")
    y = df["hotspot"]

    # Predictions
    y_pred = model.predict(X)
    y_prob = model.predict_proba(X)[:, 1] if hasattr(model, "predict_proba") else None

    # Metrics
    print("\n📊 Classification Report:\n")
    print(classification_report(y, y_pred))

    # Ensure reports dir exists
    os.makedirs(reports_dir, exist_ok=True)

    # =============================
    # 1. Confusion Matrix
    # =============================
    cm = confusion_matrix(y, y_pred)
    plt.figure(figsize=(6, 5))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", xticklabels=[0, 1], yticklabels=[0, 1])
    plt.title("Confusion Matrix")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.savefig(os.path.join(reports_dir, "confusion_matrix.png"))
    plt.close()

    # =============================
    # 2. ROC Curve
    # =============================
    if y_prob is not None:
        fpr, tpr, _ = roc_curve(y, y_prob)
        roc_auc = auc(fpr, tpr)

        plt.figure(figsize=(6, 5))
        plt.plot(fpr, tpr, label=f"ROC curve (AUC = {roc_auc:.2f})")
        plt.plot([0, 1], [0, 1], linestyle="--", color="gray")
        plt.xlabel("False Positive Rate")
        plt.ylabel("True Positive Rate")
        plt.title("ROC Curve")
        plt.legend(loc="lower right")
        plt.savefig(os.path.join(reports_dir, "roc_curve.png"))
        plt.close()

    # =============================
    # 3. Feature Importance (Tree-based models only)
    # =============================
    if hasattr(model, "feature_importances_"):
        importance = model.feature_importances_
        feature_names = X.columns

        sorted_idx = importance.argsort()
        plt.figure(figsize=(8, 6))
        plt.barh([feature_names[i] for i in sorted_idx], importance[sorted_idx])
        plt.title("Feature Importance")
        plt.xlabel("Importance")
        plt.tight_layout()
        plt.savefig(os.path.join(reports_dir, "feature_importance.png"))
        plt.close()

    print(f"\n✅ Evaluation complete. Plots saved to {reports_dir}")

if __name__ == "__main__":
    evaluate_model(
        model_path="models/best_model.pkl",
        data_path="data/processed/mpumalanga_features.csv",
        reports_dir="reports/figures/"
    )
