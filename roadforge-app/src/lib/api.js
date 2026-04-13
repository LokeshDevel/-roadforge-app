// ============================================================
// RoadForge — API Client
// ============================================================

/**
 * Calls the Gemini roadmap generation endpoint.
 * @param {{ goal: string, totalWeeks: number, hoursPerWeek: number }} params
 * @returns {Promise<Object>} The generated roadmap data
 */
export async function generateRoadmap({ goal, totalWeeks, hoursPerWeek }) {
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal, totalWeeks, hoursPerWeek }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server error (${response.status})`);
    }

    const data = await response.json();

    // Validate the response has the expected shape
    if (!data.title || !Array.isArray(data.phases)) {
      throw new Error('Invalid response format from AI. Please try again.');
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection and try again.');
    }
    throw error;
  }
}
