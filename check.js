import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const GROQ_KEY = process.env.GROQ_API_KEY;
const HF_KEY = process.env.HF_API_KEY;

/* ---------------- TIMEOUT ---------------- */
async function fetchWithTimeout(url, options, timeout = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

/* ---------------- RETRY HELPER ---------------- */
async function retry(fn, times = 2) {
  for (let i = 0; i < times; i++) {
    const res = await fn();
    if (res) return res;
  }
  return null;
}

/* ---------------- GROQ ---------------- */
async function askGroq(prompt) {
  try {
    const res = await fetchWithTimeout(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant", // ✅ STABLE MODEL
          messages: [{ role: "user", content: prompt }],
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      console.log("❌ Groq error:", data.error?.message);
      return null;
    }

    return data.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.log("❌ Groq failed:", err.message);
    return null;
  }
}

/* ---------------- HF (SAFE) ---------------- */
async function askHF(prompt) {
  try {
    const res = await fetchWithTimeout(
      "https://api-inference.huggingface.co/models/google/flan-t5-base",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
        }),
      }
    );

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.log("❌ HF non-JSON response");
      return null;
    }

    if (data.error) {
      console.log("❌ HF error:", data.error);
      return null;
    }

    return Array.isArray(data)
      ? data[0]?.generated_text
      : data?.generated_text || null;
  } catch (err) {
    console.log("❌ HF failed:", err.message);
    return null;
  }
}

/* ---------------- AI ROUTER ---------------- */
export async function askAI(prompt) {
  console.log("🚀 Prompt:", prompt);

  // 1. Groq (retry enabled)
  const groq = await retry(() => askGroq(prompt));
  if (groq) return { source: "groq", text: groq };

  // 2. HF fallback
  const hf = await retry(() => askHF(prompt));
  if (hf) return { source: "huggingface", text: hf };

  // 3. Final fallback
  return {
    source: "fallback",
    text: "AI services are temporarily unavailable. Please try again.",
  };
}

/* ---------------- TEST ---------------- */
async function test() {
  const res = await askAI("Explain AI in one line");
  console.log("\n🧠 RESULT:");
  console.log(res);
}

test();