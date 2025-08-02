import express from 'express';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));


async function callGeminiAPI(userInput: string): Promise<string> {
    const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': process.env.GEMINI_API_KEY!
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: `あなたは書道家であり剣士であり、癒しのアドバイザーです。ユーザーが「${userInput}」と言いました。適切な稽古法（書道・剣術・護身術）を簡潔に提案してください。` }
            ]
          }
        ]
      })
    });
  
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini API error response: ${errorText}`);
      throw new Error(`Gemini API error: ${response.statusText}`);
    }
  
    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!replyText) {
      throw new Error('No valid response from Gemini API');
    }
    return replyText;
  }
  
  

app.post('/api/diagnose', async (req, res) => {
  const userInput = req.body.message;
  try {
    const reply = await callGeminiAPI(userInput);
    res.json({ reply });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '診断に失敗しました。' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Sho-Ken App with Gemini API running at http://localhost:${port}`);
});
