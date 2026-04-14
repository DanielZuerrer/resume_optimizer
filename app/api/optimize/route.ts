import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 120;

const client = new Anthropic();

export async function POST(req: Request) {
  const { masterData, jobDescription, model: modelParam } = await req.json();
  const model = modelParam === "sonnet" ? "claude-sonnet-4-6"
    : modelParam === "opus" ? "claude-opus-4-6"
    : "claude-haiku-4-5";
  if (!masterData || !jobDescription)
    return Response.json({ error: "Missing masterData or jobDescription" }, { status: 400 });

  const masterYaml: string = masterData;
  const jobPageText: string = jobDescription;

  // Extract allowlists directly from the YAML text to include in the prompt
  const expertiseItems = [...masterYaml.matchAll(/^expertise:\n((?:  - ".+"\n)+)/gm)]
    .flatMap(m => [...m[1].matchAll(/  - "(.+)"/g)].map(x => x[1]));

  const skillItems = [...masterYaml.matchAll(/    skill-list:\n((?:      - ".+"\n)+)/gm)]
    .flatMap(m => [...m[1].matchAll(/      - "(.+)"/g)].map(x => x[1]));

  const stream = client.messages.stream({
    model,
    max_tokens: 8096,
    system: `You are an expert resume optimizer. Your output must always be valid YAML.

Rules:
- Return ONLY the tailored YAML. No explanations, no markdown, no code fences.
- Preserve the exact structure, keys, and nesting of the input YAML — never add, remove, or rename any keys.
- Only change leaf values (strings, lists of strings) to better match the job posting.
- Do not change values that are not relevant to the job posting.

STRICT ALLOWLISTS — these are the ONLY permitted values for the following fields:

"expertise" items (you may only use items from this exact list, verbatim):
${expertiseItems.map(i => `- "${i}"`).join("\n")}

"skill-list" items (you may only use items from this exact list, verbatim):
${skillItems.map(i => `- "${i}"`).join("\n")}

For both lists: select a subset, reorder freely, but never alter wording, never add anything not on the list above.
For "expertise": always include at least 10 items.
For "skill-list" items that are programming languages: never remove any, only reorder them.
For "technologies": always include at least 10 items; pick the most relevant to the job description and sort them from most to least relevant.
For experience entries: never change title, organization, location, or dates — these are fixed facts.
For experience descriptions: this is a HARD constraint — treat the original bullet points as the only source of truth.
- Every output bullet must correspond directly to a bullet that exists in the original for that same experience item. No exceptions.
- You may reword a bullet to sound more relevant to the job posting, but every fact, technology, metric, outcome, and responsibility in the output bullet must already be present in the original bullet you are rewriting.
- You may not merge content from different experience items.
- You may not add technologies, tools, metrics, outcomes, or responsibilities that do not appear in the original bullet.
- You may not split one original bullet into two output bullets if doing so would require inventing or implying content not in the original.
- You may remove a bullet that is not relevant to the job posting, but always keep at least 3 bullets per experience item.
- When in doubt: copy the original bullet verbatim rather than risk inventing anything.`,
    messages: [
      {
        role: "user",
        content: `<resume>\n${masterYaml}\n</resume>\n\n<job_posting>\n${jobPageText}\n</job_posting>\n\nReturn the tailored resume YAML.`,
      },
      ...(model === "claude-sonnet-4-6" ? [] : [{
        role: "assistant" as const,
        content: masterYaml.split("\n")[0],
      }]),
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      if (model !== "claude-sonnet-4-6") {
        controller.enqueue(encoder.encode(masterYaml.split("\n")[0]));
      }
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err) {
        controller.enqueue(encoder.encode(`\n\n[Error: ${err instanceof Error ? err.message : err}]`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
