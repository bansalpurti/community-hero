const { GoogleGenerativeAI } = require("@google/generative-ai");

let model = null;

try {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    const genAI = new GoogleGenerativeAI(apiKey);

    model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    console.log("✅ Gemini initialized successfully.");
  } else {
    console.log("⚠️ GEMINI_API_KEY missing. Smart Fallback enabled.");
  }
} catch (err) {
  console.log("⚠️ Gemini initialization failed.");
  console.log(err.message);
}

/**
 * Smart AI Fallback
 */
function smartFallback(text = "") {
  text = text.toLowerCase();

  let category = "Other";
  let priority = "Medium";
  let confidence = 70;

  // Streetlights
  if (
    text.includes("streetlight") ||
    text.includes("street light") ||
    text.includes("light") ||
    text.includes("lamp") ||
    text.includes("lamp post") ||
    text.includes("streetlamp")
  ) {
    category = "Broken Streetlights";
    priority = "High";
    confidence = 95;
  }

  // Potholes
  else if (
    text.includes("pothole") ||
    text.includes("road crack") ||
    text.includes("road damage") ||
    text.includes("crack")
  ) {
    category = "Potholes";
    priority = "Medium";
    confidence = 95;
  }

  // Garbage
  else if (
    text.includes("garbage") ||
    text.includes("trash") ||
    text.includes("waste") ||
    text.includes("dustbin")
  ) {
    category = "Garbage";
    priority = "Low";
    confidence = 93;
  }

  // Water
  else if (
    text.includes("water") ||
    text.includes("pipe") ||
    text.includes("leak")
  ) {
    category = "Water Supply";
    priority = "High";
    confidence = 94;
  }

  // Electricity
  else if (
    text.includes("electric") ||
    text.includes("wire") ||
    text.includes("transformer")
  ) {
    category = "Electricity";
    priority = "High";
    confidence = 92;
  }

  // Drainage
  else if (
    text.includes("drain") ||
    text.includes("sewer")
  ) {
    category = "Drainage";
    priority = "High";
    confidence = 91;
  }

  return {
    category,
    priority,
    confidence,
    source: "Smart Fallback",
  };
}

async function analyzeIssue(title = "", description = "") {
  const issueText = `${title} ${description}`;

  if (!model) {
    console.log("⚠️ Gemini unavailable. Using Smart Fallback.");
    return smartFallback(issueText);
  }

  try {
    const prompt = `
You are an AI assistant that classifies civic issues.

Possible categories:
- Potholes
- Garbage
- Broken Streetlights
- Water Supply
- Drainage
- Electricity
- Road Damage
- Public Property Damage
- Illegal Dumping
- Other

Issue Title:
${title}

Issue Description:
${description}

Return ONLY valid JSON like this:

{
  "category": "",
  "priority": "",
  "confidence": 0
}
`;
    

    const result = await model.generateContent(prompt);

    const response = await result.response;

    const text = response.text();

    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    return {
      category: parsed.category || "Other",
      priority: parsed.priority || "Medium",
      confidence: Number(parsed.confidence) || 90,
      source: "Gemini AI",
    };
  } catch (err) {
    console.log("❌ Gemini Error:", err.message);
    console.log("✅ Switching to Smart Fallback...");

    return smartFallback(issueText);
  }
}

module.exports = {
  analyzeIssue,
};