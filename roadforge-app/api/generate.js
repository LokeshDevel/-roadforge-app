// ============================================================
// RoadForge — Gemini Roadmap Generation API
// Vercel Serverless Function
// ============================================================

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { goal, totalWeeks, hoursPerWeek } = req.body;

  // Validate input
  if (!goal || !totalWeeks || !hoursPerWeek) {
    return res.status(400).json({ error: 'Missing required fields: goal, totalWeeks, hoursPerWeek' });
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;

  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: 'Server configuration error: missing API key' });
  }

  const prompt = `You are an expert learning path designer. Create a structured learning roadmap as JSON.

## Input
- **Learning Goal**: "${goal}"
- **Total Duration**: ${totalWeeks} weeks  
- **Time Investment**: ${hoursPerWeek} hours per week

## Requirements
- Break the journey into 4–6 phases
- Each phase should have 2–5 learning topics
- Each phase should have 1 mini hands-on project
- Each phase should have 2–4 curated resources (mix of video, docs, article types)
- Resources should be real, well-known learning resources (official docs, popular YouTube channels, renowned courses)
- Assign a distinct, visually appealing hex color to each phase
- Ensure phases flow logically (fundamentals → intermediate → advanced → capstone)
- Week ranges must be contiguous and cover the full ${totalWeeks} weeks

## Output Format
Return ONLY valid JSON with NO markdown formatting, code fences, or explanation. The JSON schema:

{
  "title": "string — a compelling title for this roadmap",
  "total_weeks": ${totalWeeks},
  "phases": [
    {
      "phase_name": "string — short phase title",
      "weeks": "string — e.g. 'Week 1–3'",
      "week_start": number,
      "week_end": number,
      "color": "string — hex color e.g. '#4fffb0'",
      "topics": ["string"],
      "project": "string — mini-project description",
      "resources": [
        {
          "title": "string — resource name",
          "url": "string — valid URL",
          "type": "video|docs|article"
        }
      ]
    }
  ]
}`;

  try {
    const response = await fetch(
      `https://api.groq.com/openai/v1/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + GROQ_API_KEY
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          response_format: { type: 'json_object' }
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Groq API error:', response.status, errorText);
      return res.status(502).json({ error: 'AI service error. Please try again.' });
    }

    const data = await response.json();

    // Extract the text from Groq's response
    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      return res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
    }

    // Parse the JSON from the response
    let roadmap;
    try {
      // Clean potential markdown code fences
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      roadmap = JSON.parse(cleanText);
    } catch (parseError) {
      console.error('Failed to parse AI response:', text);
      return res.status(502).json({ error: 'AI returned invalid data. Please try again.' });
    }

    // Validate structure
    if (!roadmap.title || !Array.isArray(roadmap.phases) || roadmap.phases.length === 0) {
      return res.status(502).json({ error: 'AI returned incomplete data. Please try again.' });
    }

    return res.status(200).json(roadmap);
  } catch (error) {
    console.error('Generation error:', error);
    return res.status(500).json({ error: 'Internal server error. Please try again.' });
  }
}
