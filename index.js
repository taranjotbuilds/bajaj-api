const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const EMAIL = "taranjot1534.be23@chitkarauniversity.edu.in";


app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});


const fib = (n) => {
  const out = [];
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    out.push(a);
    [a, b] = [b, a + b];
  }
  return out;
};

const isPrime = (x) => {
  if (!Number.isInteger(x) || x < 2) return false;
  for (let i = 2; i * i <= x; i++) {
    if (x % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const hcfArr = (arr) => arr.reduce((acc, v) => gcd(acc, v));
const lcm2 = (a, b) => (a / gcd(a, b)) * b;
const lcmArr = (arr) => arr.reduce((acc, v) => lcm2(acc, v));


app.post("/bfhl", async (req, res) => {
  try {
    const keys = Object.keys(req.body || {});

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Send exactly one key: fibonacci | prime | lcm | hcf | AI",
      });
    }

    const k = keys[0];
    let data;


    if (k === "fibonacci") {
      const n = req.body.fibonacci;

      if (!Number.isInteger(n) || n < 0) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "fibonacci must be integer >= 0",
        });
      }

      data = fib(n);
    }

 
    else if (k === "prime") {
      const arr = req.body.prime;

      if (!Array.isArray(arr) || !arr.every(Number.isInteger)) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "prime must be integer array",
        });
      }

      data = arr.filter(isPrime);
    }


    else if (k === "hcf") {
      const arr = req.body.hcf;

      if (
        !Array.isArray(arr) ||
        arr.length === 0 ||
        !arr.every((x) => Number.isInteger(x) && x > 0)
      ) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "hcf must be non-empty positive integer array",
        });
      }

      data = hcfArr(arr);
    }

   

    else if (k === "lcm") {
      const arr = req.body.lcm;

      if (
        !Array.isArray(arr) ||
        arr.length === 0 ||
        !arr.every((x) => Number.isInteger(x) && x > 0)
      ) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "lcm must be non-empty positive integer array",
        });
      }

      data = lcmArr(arr);
    }

   
    else if (k === "AI") {
      const q = req.body.AI;

      if (typeof q !== "string" || q.trim().length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "AI must be a non-empty string",
        });
      }

      if (!process.env.GEMINI) {
        return res.status(500).json({
          is_success: false,
          official_email: EMAIL,
          error: "Missing GEMINI key",
        });
      }

      const resp = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI}`,
        {
          contents: [{ parts: [{ text: q }] }],
        }
      );

      const text =
        resp?.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      data = text.trim().split(/\s+/)[0] || "Unknown";
    }

    else {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Invalid key",
      });
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data,
    });
  } catch (e) {
    return res.status(500).json({
      is_success: false,
      official_email: EMAIL,
      error: "Server error",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("🚀 Server running on", PORT));
