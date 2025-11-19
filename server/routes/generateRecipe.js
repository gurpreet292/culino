const express = require('express')
const fetch = (...args) => import('node-fetch').then(({default: f}) => f(...args))
const router = express.Router()

// This route accepts { prompt, pantry } and returns a JSON recipe object
router.post('/', async (req, res)=>{
  const { prompt, pantry } = req.body || {}
  const system = `You are a creative chef. Given a list of available ingredients and a user's request, generate a simple recipe. Respond ONLY with a JSON object in this format: { title: "...", ingredients: ["..."], instructions: "..." }`;

  if(!prompt) return res.status(400).json({ error: 'prompt required' })

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY
  if(!GEMINI_API_KEY){
    // Mock response for local development
    const mock = {
      title: 'Pantry-Style Spicy Chicken & Broccoli',
      ingredients: ['Chicken', 'Broccoli', 'Chili flakes', 'Soy sauce', 'Garlic', 'Oil'],
      instructions: '1. Sauté garlic in oil. 2. Add chicken and cook until done. 3. Add broccoli and soy sauce, toss. 4. Sprinkle chili flakes and serve.'
    }
    return res.json(mock)
  }

  try{
    // Example call — adapt to the exact Gemini API shape you use.
    // Many Gemini APIs take a text prompt; below is a generic POST.
    const body = {
      prompt: `${system}\n\nPantry: ${JSON.stringify(pantry)}\nUser: ${prompt}`,
      max_tokens: 800,
      temperature: 0.7
    }

    const apiRes = await fetch('https://api.gemini.example.com/v1/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GEMINI_API_KEY}`
      },
      body: JSON.stringify(body)
    })
    const text = await apiRes.text()
    // The system prompt asked for raw JSON; try to parse.
    try{
      const json = JSON.parse(text)
      return res.json(json)
    }catch(parseErr){
      // If the model wrapped it in text, attempt to extract JSON inside text
      const m = text.match(/\{[\s\S]*\}/)
      if(m){
        try{ return res.json(JSON.parse(m[0])) }catch(e){}
      }
      return res.status(500).json({ error: 'Could not parse model response', raw: text })
    }
  }catch(err){
    console.error(err)
    return res.status(500).json({ error: 'generation_failed' })
  }
})

module.exports = router
