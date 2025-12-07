import express, { Request, Response } from "express";
import cors from "cors";
import axios from "axios";

const app = express();
app.use(express.json());

// Allow CORS
app.use(cors({
  origin: "*",
  methods: "*",
  allowedHeaders: "*",
}));

// URL of your Python FastAPI ML backend
const PYTHON_API = "http://127.0.0.1:8000"; 
// Change this to your deployed Python backend URL

app.post("/predict", async (req: Request, res: Response) => {
  try {
    const payload = req.body;

    // Forward to FastAPI endpoint
    const response = await axios.post(`${PYTHON_API}/predict`, payload);

    res.json(response.data);
  } catch (error) {
    console.error("Prediction error:", error);
    res.status(500).json({ error: "Failed to get prediction from Python API" });
  }
});

app.listen(5000, () => {
  console.log("TypeScript backend running on port 5000");
});
