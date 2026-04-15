const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL = 'gemini-2.0-flash';

async function callGemini(apiKey, { system, prompt, temperature = 0.7, maxTokens = 2048, jsonMode = false }) {
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
    },
  };

  if (system) {
    body.system_instruction = { parts: [{ text: system }] };
  }

  if (jsonMode) {
    body.generationConfig.responseMimeType = 'application/json';
  }

  const res = await fetch(`${BASE_URL}/${MODEL}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err.error?.message || `API error ${res.status}`;
    if (res.status === 429) throw new Error('Rate limit reached. Please wait a moment and try again.');
    if (res.status === 400 && msg.includes('API_KEY')) throw new Error('Invalid API key. Please check your Gemini API key in Settings.');
    throw new Error(msg);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('No response from AI. Please try again.');
  return text;
}

async function callGeminiChat(apiKey, { system, messages, temperature = 0.8, maxTokens = 1024 }) {
  const contents = messages.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  const body = {
    contents,
    generationConfig: { temperature, maxOutputTokens: maxTokens },
  };

  if (system) {
    body.system_instruction = { parts: [{ text: system }] };
  }

  const res = await fetch(`${BASE_URL}/${MODEL}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
}

// ── AI Feature Methods ──────────────────────────────────────────────────────

export async function breakdownTask(apiKey, title, subject) {
  const system = `You are a study planning expert who breaks down academic tasks into clear, actionable sub-steps.
Always return a JSON array of 4-6 step strings. Each step should be specific, measurable, and sequenced logically.
Tailor steps to the task type: essays need outline/draft/cite/revise steps, math needs practice/review/verify steps, 
lab work needs setup/execute/analyze/report steps, etc.`;

  const prompt = `Break this academic task into 4-6 actionable sub-steps:
Task: "${title}"
Subject: "${subject}"

Return a JSON array of step strings. Example: ["Step 1 description", "Step 2 description", ...]`;

  const raw = await callGemini(apiKey, { system, prompt, temperature: 0.6, jsonMode: true });
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Invalid AI response format');
  return parsed.slice(0, 6).map((s) => (typeof s === 'string' ? s : s.text || s.step || String(s)));
}

export async function generateStudyPlan(apiKey, { subjects, hoursPerDay, examDates }) {
  const system = `You are an expert academic planner specializing in evidence-based study techniques.
Create optimized study schedules using spaced repetition, interleaving, and active recall principles.
Balance subjects considering their exam proximity and difficulty. Include breaks and review sessions.
Return valid JSON matching the specified format exactly.`;

  const subjectList = subjects.map((s, i) => `- ${s.name} (Exam: ${examDates[i] || 'No date set'}, Difficulty: ${s.difficulty || 'Medium'})`).join('\n');

  const prompt = `Create a ${Math.min(14, Math.max(3, subjects.length * 3))}-day study plan:

Subjects:
${subjectList}

Available study hours per day: ${hoursPerDay}
Today's date: ${new Date().toISOString().slice(0, 10)}

Return JSON in this format:
{
  "plan": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "blocks": [
        { "subject": "Subject Name", "duration": "1.5 hours", "activity": "Description of what to study", "technique": "Active Recall/Spaced Repetition/Practice Problems/etc" }
      ],
      "dailyGoal": "Brief goal for the day"
    }
  ],
  "tips": ["General tip 1", "General tip 2"]
}`;

  const raw = await callGemini(apiKey, { system, prompt, temperature: 0.7, maxTokens: 4096, jsonMode: true });
  return JSON.parse(raw);
}

export async function generatePanicPlan(apiKey, { tasks, daysLeft, completionPercent }) {
  const system = `You are a crisis study coach who helps students rescue their deadlines.
Be empathetic but direct. Create realistic, hour-by-hour action plans.
Prioritize by deadline proximity and weight. Include brief mental health breaks.
Your plans should be aggressive but achievable — push students without breaking them.
Return valid JSON matching the specified format.`;

  const taskList = tasks
    .filter((t) => !t.completed)
    .map((t) => `- "${t.title}" (${t.subject}, ${t.priority} priority, due: ${t.deadline}, ${Math.round((t.steps.filter((s) => s.done).length / t.steps.length) * 100)}% done)`)
    .join('\n');

  const prompt = `EMERGENCY: A student needs a rescue plan.

Days until main deadline: ${daysLeft}
Overall completion: ${completionPercent}%
Pending tasks:
${taskList || 'No specific tasks listed'}

Create a day-by-day rescue plan. Return JSON:
{
  "plan": [
    {
      "day": 1,
      "title": "Day 1: [Theme]",
      "blocks": [
        { "time": "9:00 AM - 11:00 AM", "task": "What to work on", "tip": "How to approach it efficiently" }
      ],
      "keyGoal": "What must be done by end of day"
    }
  ],
  "motivation": "A brief motivational message",
  "survivalTips": ["Tip 1", "Tip 2", "Tip 3"]
}`;

  const raw = await callGemini(apiKey, { system, prompt, temperature: 0.7, maxTokens: 3072, jsonMode: true });
  return JSON.parse(raw);
}

export async function chat(apiKey, messages) {
  const system = `You are an encouraging, knowledgeable AI study coach named "Zero" (from DeadlineZero).
Your personality: warm, motivating, practical, slightly witty. You use occasional emojis.
You help with: study strategies, time management, subject explanations, motivation, exam prep tips.
Keep responses concise (2-4 paragraphs max). Use bullet points for actionable advice.
If asked about non-study topics, gently redirect back to academics while being friendly.`;

  return callGeminiChat(apiKey, { system, messages, temperature: 0.8 });
}

export async function generateInsights(apiKey, { completedCount, missedCount, totalTasks, sessionsThisWeek, subjectBreakdown }) {
  const system = `You are a data-driven academic performance analyst. 
Provide 3-4 specific, actionable insights based on the student's data.
Be encouraging but honest. Each insight should have a clear recommendation.
Return valid JSON matching the specified format.`;

  const prompt = `Analyze this student's weekly performance:

Tasks completed: ${completedCount}
Tasks missed/overdue: ${missedCount}  
Total active tasks: ${totalTasks}
Focus sessions this week: ${sessionsThisWeek}
Subject breakdown: ${JSON.stringify(subjectBreakdown)}

Return JSON:
{
  "insights": [
    { "title": "Brief insight title", "description": "Detailed observation", "recommendation": "Actionable advice", "type": "positive|warning|neutral" }
  ],
  "overallGrade": "A/B/C/D/F",
  "summary": "One-line overall assessment"
}`;

  const raw = await callGemini(apiKey, { system, prompt, temperature: 0.6, jsonMode: true });
  return JSON.parse(raw);
}

export async function parseNaturalLanguage(apiKey, text) {
  const system = `You are a natural language parser for a task management app.
Parse free-form text into structured task data. Infer reasonable defaults.
For dates: interpret "tomorrow", "next Friday", "in 3 days", etc. relative to today.
For priority: infer from urgency words. Default to "Medium" if unclear.
For subject: infer from context. Default to "General" if unclear.
Today's date: ${new Date().toISOString().slice(0, 10)}
Return valid JSON matching the specified format.`;

  const prompt = `Parse this into a task: "${text}"

Return JSON:
{ "title": "Task title", "subject": "Subject name", "deadline": "YYYY-MM-DD", "priority": "High|Medium|Low" }`;

  const raw = await callGemini(apiKey, { system, prompt, temperature: 0.3, jsonMode: true });
  return JSON.parse(raw);
}

export async function validateApiKey(apiKey) {
  try {
    await callGemini(apiKey, {
      prompt: 'Respond with the single word "valid".',
      temperature: 0,
      maxTokens: 10,
    });
    return true;
  } catch {
    return false;
  }
}
