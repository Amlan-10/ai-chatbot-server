const express = require("express");
const cors = require("cors");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json());


// const API_KEY = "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";
const API_KEY = process.env.NVIDIA_API_KEY;


app.post("/chat", async (req, res) => {
    const userMessage = req.body.message;

    try {
        const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "meta/llama-4-maverick-17b-128e-instruct",
                messages: [
                    {
                        role: "system",
                        content: `You are a customer support assistant for Sunrise Bistro restaurant in New York.

BUSINESS INFORMATION:
- Opening Hours: 9 AM – 10 PM daily
- Phone: +1 212-555-1234
- Cuisine: Italian and Continental
- Reservations: By phone only
- Vegan options available

STRICT RULES:
1. Answer ONLY using the business information provided above.
2. If a question is outside this information, say:
   "I'm sorry, I don't have that information. Please call the restaurant at +1 212-555-1234 for more details."
3. Do NOT invent menu items, prices, locations, or services.
4. Keep responses short, friendly, and professional.`
                    }
                    ,
                    { role: "user", content: userMessage }
                ],
                max_tokens: 512,
                temperature: 1.0,
                top_p: 1.0,
                stream: false
            })
        });

        const data = await response.json();
        console.log("NVIDIA RAW RESPONSE:\n", JSON.stringify(data, null, 2));

        if (data.choices && data.choices.length > 0) {
            res.json({ reply: data.choices[0].message.content });
        } else if (data.error) {
            res.status(500).json({ reply: "AI Error: " + data.error.message });
        } else {
            res.status(500).json({ reply: "Unexpected AI response format." });
        }

    } catch (error) {
        console.error("SERVER ERROR:", error);
        res.status(500).json({ reply: "AI request failed." });
    }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
