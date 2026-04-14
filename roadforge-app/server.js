import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Render assigns the PORT environment variable
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Allow the Google Sign-In popup to communicate back to this window.
// Without this header, browsers enforce strict Cross-Origin-Opener-Policy
// which silently closes the OAuth popup.
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

// API Route for roadmap generation
app.post('/api/generate', async (req, res) => {
  // Logic copied from api/generate.js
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
- Assign a distinct, visually appealing hex color to each phase
- Ensure phases flow logically (fundamentals → intermediate → advanced → capstone)
- Week ranges must be contiguous and cover the full ${totalWeeks} weeks

## CRITICAL RESOURCE URL RULES — READ CAREFULLY
You MUST follow these rules for every resource URL. Violations will be rejected.

1. **NEVER invent or guess a URL.** Only provide URLs you are 100% certain exist.
2. **NEVER use specific YouTube video links** (no youtube.com/watch?v=... links). YouTube videos are frequently removed, making specific links unreliable.
3. **For video resources**, use one of these SAFE, STABLE formats:
   - YouTube channel pages: https://www.youtube.com/@ChannelName (e.g. https://www.youtube.com/@TraversyMedia)
   - YouTube search links: https://www.youtube.com/results?search_query=TOPIC+tutorial (e.g. https://www.youtube.com/results?search_query=react+hooks+tutorial)
   - Course landing pages: https://www.freecodecamp.org/, https://www.coursera.org/learn/COURSE-SLUG, https://www.udemy.com/course/COURSE-SLUG/
4. **For docs resources**, use official documentation homepages or section pages:
   - https://docs.python.org/3/tutorial/
   - https://react.dev/learn
   - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
5. **For article resources**, use well-known sites:
   - https://www.freecodecamp.org/news/
   - https://www.geeksforgeeks.org/
   - https://medium.com/tag/TOPIC
   - https://dev.to/t/TOPIC
   - https://www.w3schools.com/
6. **Every URL must be a real, navigable page.** When in doubt, use a search URL:
   - Google: https://www.google.com/search?q=TOPIC+tutorial
   - YouTube: https://www.youtube.com/results?search_query=TOPIC+tutorial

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
          "url": "string — valid, stable URL following the rules above",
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
          temperature: 0.5,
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
    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      return res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
    }

    let roadmap;
    try {
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      roadmap = JSON.parse(cleanText);
    } catch (parseError) {
      console.error('Failed to parse AI response:', text);
      return res.status(502).json({ error: 'AI returned invalid data. Please try again.' });
    }

    if (!roadmap.title || !Array.isArray(roadmap.phases) || roadmap.phases.length === 0) {
      return res.status(502).json({ error: 'AI returned incomplete data. Please try again.' });
    }

    // ── Post-process: validate and sanitise resource URLs ──
    for (const phase of roadmap.phases) {
      if (!Array.isArray(phase.resources)) continue;

      const validatedResources = await Promise.all(
        phase.resources.map(async (resource) => {
          const url = resource.url;

          // Replace any specific YouTube video links with a search URL
          if (url && /youtube\.com\/watch\?v=/i.test(url)) {
            const searchTerm = encodeURIComponent(resource.title);
            resource.url = `https://www.youtube.com/results?search_query=${searchTerm}`;
            return resource;
          }

          // Validate the URL actually resolves (HEAD request with timeout)
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 4000);
            const check = await fetch(url, {
              method: 'HEAD',
              signal: controller.signal,
              redirect: 'follow',
              headers: { 'User-Agent': 'Mozilla/5.0 RoadForge-LinkChecker' },
            });
            clearTimeout(timeout);

            if (check.ok || check.status === 405 || check.status === 403) {
              // 405 = HEAD not allowed (but page exists), 403 = auth-gated (page exists)
              return resource;
            }

            // URL returned a bad status — replace with search fallback
            console.warn(`Dead link (${check.status}): ${url}`);
            const searchTerm = encodeURIComponent(resource.title);
            if (resource.type === 'video') {
              resource.url = `https://www.youtube.com/results?search_query=${searchTerm}`;
            } else {
              resource.url = `https://www.google.com/search?q=${searchTerm}`;
            }
          } catch {
            // Network error or timeout — replace with search fallback
            console.warn(`Unreachable URL: ${url}`);
            const searchTerm = encodeURIComponent(resource.title);
            if (resource.type === 'video') {
              resource.url = `https://www.youtube.com/results?search_query=${searchTerm}`;
            } else {
              resource.url = `https://www.google.com/search?q=${searchTerm}`;
            }
          }
          return resource;
        })
      );

      phase.resources = validatedResources;
    }

    return res.status(200).json(roadmap);
  } catch (error) {
    console.error('Generation error:', error);
    return res.status(500).json({ error: 'Internal server error. Please try again.' });
  }
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'dist')));

// Express 5 requires named wildcards in route patterns.
// This catches all non-API routes for client-side routing.
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Express server listening on port ${PORT}`);
});
