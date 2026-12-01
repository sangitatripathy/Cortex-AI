import { getModel } from "../config/llmModel.js";
import { deductCredits } from "../utils/deductCredits.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const codingAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId,"coding")
  const intentLlm = getModel("intent");
  const llm = getModel("coding");

  const intentRes = await intentLlm.invoke(`
    You are an intent classifier.

    Return ONLY one of these values.

    Definitions:
    - WEB_PROJECT: the user explicitly wants a website, web page, landing page,
      web app, UI, dashboard, or something that needs HTML/CSS/JS to be built
      and viewed in a browser.
    - CODE_SNIPPET: the user wants code for an algorithm, function, program,
      data structure, script, or any programming logic (e.g. binary search,
      selection sort, linked list, API call) in any language, WITHOUT asking
      for a website/UI. Asking for "just code" is CODE_SNIPPET.
      When in doubt between WEB_PROJECT and CODE_SNIPPET, choose CODE_SNIPPET.

    WEB_PROJECT
    CODE_SNIPPET
    CODE_REVIEW
    CODE_EXPLANATION
    DEBUGGING
    OPTIMIZATION
    CONVERSION
    DOCUMENTATION

    User Request:
    ${state.prompt}
  `);

  const intent = intentRes.content.trim().replace(/^["']|["']$/g, "");

  console.log("Intent:", intent);


  if (intent === "CODE_SNIPPET") {
    const res = await llm.invoke(`
      You are CortexAI Coding Agent.

      Answer the request with clean, working code in the language the user
      asked for (if none is specified, use JavaScript or Python as appropriate).

      Rules:
      - Return Markdown with the code in fenced code blocks.
      - Do NOT create HTML, CSS or a website unless explicitly requested.
      - Add a short explanation and time/space complexity when relevant.
      - Keep it concise.

      User Request:
      ${state.prompt}
    `);

    await deductCredits(state.userId, "coding", state.sessionId);

    return {
      ...state,
      aiResponse: res.content,
      artifacts: [],
    };
  }

  if (intent === "WEB_PROJECT") {
    const prompt = `
      You are CortexAI Coding Agent.

      Generate the requested project.

      Default Stack:
      - HTML
      - CSS
      - JavaScript

      Use React / Next.js / Vue only if explicitly requested.

      Requirements:
      - Responsive
      - Modern UI
      - CSS Variables
      - Flexbox/Grid
      - Smooth scrolling
      - Hover effects
      - Beautiful spacing
      - Single page unless user asks otherwise

      IMAGES
      ============================

      Always use real Unsplash images

      IMPORTANT:
      Return ONLY valid JSON.

      The response MUST have exactly this structure:

      {
        "files": [
          {
            "name": "index.html",
            "content": "complete file content"
          },
          {
            "name": "style.css",
            "content": "complete file content"
          },
          {
            "name": "script.js",
            "content": "complete file content"
          }
        ]
      }

      IMPORTANT JSON RULES:

      - Start with {
      - End with }
      - Do NOT use markdown
      - Do NOT use \`\`\`
      - Do NOT add explanations
      - Escape all double quotes inside strings
      - Escape newlines inside strings as \\n
      - Escape backslashes when necessary
      - Return valid JSON that can be parsed using JSON.parse()
      - Keep the total output compact (under ~5000 tokens): concise CSS/JS, no long comments, so the JSON is never cut off

      User Request:
      ${state.prompt}
      `;

    const res = await llm.invoke(prompt);

    let content = res.content.trim();

    content = content
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let data;

    try {
      data = JSON.parse(content);
      await deductCredits(state.userId,"coding",state.sessionId)
    } catch (error) {
      console.error("JSON PARSE ERROR:", error);
      console.error("MODEL OUTPUT:", content);

      return {
        ...state,
        aiResponse:
          "I generated the code, but the response format was invalid. Please try again.",
        artifacts: [],
      };
    }

    return {
      ...state,

      aiResponse: "Code Generated Successfully.",

      artifacts: [
        {
          id: Date.now(),
          type: "Project",
          files: data?.files || [],
          title: state.prompt,
        },
      ],
    };
  }


  const res = await llm.invoke(`
    You are CortexAI Coding Agent.

    Detected Intent:
    ${intent}

    Return Markdown only.

    Use headings like:

    # Overview

    ## Explanation

    ## Problems

    ## Improvements

    ## Best Practices

    ## Optimized Code

    User Request:
    ${state.prompt}
    `);

  return {
    ...state,
    aiResponse: res.content,
    artifacts: [],
  };
  } catch (error) {
    console.log(error)
    return{
      ...state,
      aiResponse: error?.data?.message|| "failed to generate code",
      artifacts:[]
    }
  }
  
};
