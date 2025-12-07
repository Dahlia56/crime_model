import pandas as pd
import os
 
def load_data(path: str) -> pd.DataFrame:
    """Load dataset from a CSV file."""
    return pd.read_csv(r"C:/Users/HP/Documents/My Research/Reaserch/data/raw/Crimedata/SouthAfricaCrimeStats_v2.csv")


def clean_data(df: pd.DataFrame) -> pd.DataFrame:
  
    # filter for Mpumalanga
    if "Province" in df.columns:
        df = df[df["Province"].str.lower() == "mpumalanga"]
                # Drop the Province column
        df = df.drop(columns=["Province"])
    
    
    #Convert year column to numeric 
    if "year" in df.columns:
        df["year"] = pd.to_numeric(df["year"], errors="coerce")
    
    return df

def save_processed_data(df: pd.DataFrame, path: str):
    """Save cleaned dataset to processed folder."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    df.to_csv(path, index=False)

if __name__ == "__main__":
    raw_path = (r"C:/Users/HP/Documents/My Research/Reaserch/data/raw/Crimedata/SouthAfricaCrimeStats_v2.csv")            # raw dataset (all provinces)
    processed_path = "data/processed/mpumalanga_c.csv"  # cleaned Mpumalanga-only dataset

    df = load_data(raw_path)
    df_clean = clean_data(df)
    save_processed_data(df_clean, processed_path)

    print("✅ Cleaning complete. Saved Mpumalanga dataset to:", processed_path)
    print("Shape of final dataset:", df_clean.shape)

