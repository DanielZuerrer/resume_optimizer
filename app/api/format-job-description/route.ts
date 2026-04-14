import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: Request) {
  const { text } = await req.json();
  if (!text) return Response.json({ error: "Missing text" }, { status: 400 });

  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 20000,
    temperature: 0.2,
    messages: [
      {
        role: "user",
        content: `I pasted this text from a job posting. Clean it up and extract just the job description in a format legible to both humans and LLMs. Remove any navigation, ads, or irrelevant content.\n\n${text}\n\n`,
      },
    ],
    thinking: { type: "disabled" },
  });

  const result = msg.content.find((b) => b.type === "text")?.text ?? "";
  return new Response(result);
}
