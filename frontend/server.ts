import express, { Request, Response } from "express";
import cors from "cors";
import axios, { AxiosError } from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// Allow CORS
app.use(
  cors({
    origin: "*",
    methods: "*",
    allowedHeaders: "*",
  })
);

// FastAPI backend URL
const PYTHON_API = process.env.PYTHON_API || "http://127.0.0.1:8000";

app.post("/predict", async (req: Request, res: Response) => {
  try {
    const payload = req.body;

    const response = await axios.post(`${PYTHON_API}/predict`, payload);

    res.json(response.data);
  } catch (error) {
    const err = error as AxiosError;
    console.error("Prediction error:", err.message);

    res.status(500).json({
      error: "Failed to get prediction from Python API",
      details: err.message,
    });
  }
});

app.listen(5000, () => {
  console.log("TypeScript backend running on port 5000");
});
