import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: Request) {
  const { url } = await req.json();

  const jobPageRes = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ResumeOptimizer/1.0)" },
  });

  const jobPageText = await jobPageRes.text();

  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 20000,
    temperature: 0.2,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `I downloaded this HTML from a job posting. Extract just the part that is a job description in a format legible to both humans and LLMs\n\n${jobPageText}\n\n`,
          },
        ],
      },
    ],
    thinking: {
      type: "disabled",
    },
  });

  const text = msg.content.find((b) => b.type === "text")?.text ?? "";
  return new Response(text);
}
