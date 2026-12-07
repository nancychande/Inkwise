const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

// Very small in-memory rate limiter (per IP) so nobody can drain your API quota
const hits = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 10;

function rateLimit(req, res, next) {
  const ip = req.ip;
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    return res.status(429).json({ error: "Too many requests. Please wait a minute and try again." });
  }
  recent.push(now);
  hits.set(ip, recent);
  next();
}

const TYPE_LABELS = {
  poem: "poem",
  story: "short story (about 250 words)",
  article: "short article with a title, introduction, 2 to 3 sections and a conclusion",
  quote: "set of 5 original motivational quotes"
};

app.post("/api/generate", rateLimit, async (req, res) => {
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: "Server is missing GEMINI_API_KEY." });
  }

  const topic = String(req.body.topic || "").trim().slice(0, 200);
  const type = String(req.body.type || "");

  if (!topic) {
    return res.status(400).json({ error: "Please enter a topic." });
  }
  if (!TYPE_LABELS[type]) {
    return res.status(400).json({ error: "Invalid writing type." });
  }

  const prompt = `Act as a creative writing assistant.

Write a ${TYPE_LABELS[type]} about the topic: "${topic}".

Include an attractive title, meaningful language and original ideas.
Return plain text only. Do not use markdown symbols such as ** or #.`;

  try {
    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      console.error("Gemini error:", JSON.stringify(data));
      return res.status(502).json({ error: "The AI service returned an error. Please try again." });
    }

    const text = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!text) {
      return res.status(502).json({ error: "The AI did not return any text. Try a different topic." });
    }

    res.json({ text });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Could not reach the AI service." });
  }
});

app.listen(PORT, () => {
  console.log(`InkWise running on port ${PORT}`);
});
