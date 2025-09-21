const { GoogleGenerativeAI } = require("@google/generative-ai");

// Converts image buffer to Base64 part for the API
function fileToGenerativePart(buffer, mimeType) {
  return {
    inlineData: {
      data: buffer.toString("base64"),
      mimeType
    },
  };
}

exports.handler = async function (event, context) {
  // Allow requests from any origin (for CORS)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    };
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

  const prompt = `
    You are an expert e-commerce copywriter for handmade crafts. Your tone is warm and authentic. 
    Based on the image provided, generate a JSON object with three keys: "title", "description", and "social_post".
    - title: A short, catchy product title.
    - description: A 3-paragraph product description for an online store.
    - social_post: An engaging Instagram post with 4-5 relevant hashtags.
    Respond ONLY with the valid JSON object.
  `;

  try {
    const { image_data, mime_type } = JSON.parse(event.body);
    const imageBuffer = Buffer.from(image_data, 'base64');
    const imagePart = fileToGenerativePart(imageBuffer, mime_type);

    const result = await model.generateContent([prompt, imagePart]);
    const responseText = await result.response.text();

    // Clean up the response to ensure it's valid JSON
    const cleanedResponse = responseText.trim().replace(/```json/g, "").replace(/```/g, "");

    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: cleanedResponse,
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: "Failed to generate content." }),
    };
  }
};