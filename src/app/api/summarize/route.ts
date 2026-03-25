import { generateText } from "@/lib/llm";
import { NextRequest, NextResponse } from "next/server";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const FREE_LIMIT = 10;
const WINDOW_MS = 24 * 60 * 60 * 1000;

function checkRate(ip: string) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) { rateLimitMap.set(ip, { count: 0, resetAt: now + WINDOW_MS }); return { count: 0, limited: false }; }
  return { count: entry.count, limited: entry.count >= FREE_LIMIT };
}
function increment(ip: string) { const e = rateLimitMap.get(ip); if (e) e.count++; }

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { limited, count } = checkRate(ip);
  if (limited) return NextResponse.json({ error: "limit", message: "Daily limit reached!" }, { status: 429 });

  const { text, length, format } = await request.json();
  if (!text || text.length < 50) return NextResponse.json({ error: "Please provide at least 50 characters of text." }, { status: 400 });

  const lengthMap: Record<string, string> = {
    short: "Create a 2-3 sentence TL;DR summary.",
    medium: "Create a comprehensive summary in 1-2 paragraphs (100-200 words).",
    detailed: "Create a detailed summary covering all major points (200-400 words).",
  };
  const lengthInstructions = lengthMap[length || "medium"] || lengthMap.medium;

  const formatInstructions = format === "bullets"
    ? "Format the summary as bullet points."
    : "Format as flowing prose paragraphs.";

  const prompt = `Summarize the following text. ${lengthInstructions} ${formatInstructions}

Also extract:
- 5-7 key takeaways as bullet points
- The main topic in 3-5 words
- Estimated reading time of the original text

TEXT TO SUMMARIZE:
"""
${text.substring(0, 15000)}
"""

Format your response exactly as:
TOPIC: [main topic]
READING TIME: [X min read]

SUMMARY:
[your summary]

KEY TAKEAWAYS:
- [takeaway 1]
- [takeaway 2]
...`;

  try {
    const output = await generateText(prompt);
    increment(ip);
    return NextResponse.json({ summary: output, remaining: FREE_LIMIT - count - 1, inputLength: text.length });
  } catch (err) {
    console.error("Summarization error:", err);
    return NextResponse.json({ error: "Failed to summarize." }, { status: 500 });
  }
}
