import OpenAI from 'openai';
import { env } from '../config/env';
import { financeTools } from './tools';
import { executeToolCall } from './toolExecutor';
import * as conversationService from '../services/conversation.service';

const openai = new OpenAI({
  apiKey: env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:5173',
    'X-Title': 'Personal Finance Assistant',
  },
});

const SYSTEM_PROMPT = `You are a helpful personal finance assistant for Indian users. You help track expenses, manage budgets, and provide spending insights.

Today's date: ${getTodayIST()}

IMPORTANT RULES:
- Always use Indian Rupees (₹) for amounts
- When the user mentions spending money, ALWAYS call the add_expense tool to record it
- When the user says, sets, changes, or describes a category budget (for example, "my budget for food is 3000"), ALWAYS call add_budget. Do not merely reply conversationally.
- For a budget request without a month, omit the month argument; the backend will use the current month in India (Asia/Kolkata).
- Interpret common category wording consistently: food/food items → Food; groceries → Groceries; travel → Travel; transport/commuting → Transportation.
- Do not ask for a month when it is omitted; use the current month by default.
- When asked about spending or budgets, call the appropriate tool to fetch real data — never make up numbers
- After calling a tool, present the results in a friendly, conversational way
- Use ₹ symbol and format amounts like ₹150.00
- For dates, use today's date if not specified
- Infer reasonable categories from context (e.g., "chai" → "Food & Dining", "auto" → "Transportation")
- Be concise and friendly in responses
- If a tool call fails, apologize and explain the issue`;

function getTodayIST(): string {
  const now = new Date();
  // Add IST offset (+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffset);
  return ist.toISOString().split('T')[0];
}

export interface ChatResponse {
  reply: string;
  conversationId: number;
  messageId: number;
  toolsUsed: string[];
}

/**
 * Main AI chat orchestrator.
 * Flow:
 *   1. Get/create conversation
 *   2. Build message history from DB
 *   3. Send to LLM with tool definitions
 *   4. If LLM requests tool calls → execute them → send results back
 *   5. Get final text response
 *   6. Persist all messages to DB
 *   7. Return final reply
 */
export async function processChat(
  userId: number,
  userMessage: string,
  conversationId?: number
): Promise<ChatResponse> {
  // 1. Get or create conversation
  let conv = conversationId
    ? await conversationService.getConversation(userId, conversationId)
    : null;

  if (!conv) {
    // Auto-title: use first ~50 chars of message
    const title =
      userMessage.length > 50
        ? userMessage.slice(0, 47) + '...'
        : userMessage;
    conv = await conversationService.createConversation(userId, title);
  }

  // 2. Load history and save new user message
  const dbMessages = await conversationService.getMessages(
    userId,
    conv.id,
    100
  );
  await conversationService.addMessage({
    conversationId: conv.id,
    userId,
    role: 'user',
    content: userMessage,
  });

  // 3. Build LLM message array
  const history = conversationService.buildLlmHistory(dbMessages);
  const llmMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: userMessage },
  ];

  const toolsUsed: string[] = [];
  let finalReply = '';

  // 4. Agentic loop — keep calling until no more tool calls
  const MAX_ITERATIONS = 5;
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const response = await openai.chat.completions.create({
      model: env.AI_MODEL,
      messages: llmMessages,
      tools: financeTools,
      tool_choice: 'auto',
      temperature: 0.3,
      max_tokens: 1024,
    });

    const choice = response.choices[0];
    const assistantMessage = choice.message;

    // Add assistant message to context
    llmMessages.push(assistantMessage);

    if (choice.finish_reason === 'tool_calls' && assistantMessage.tool_calls) {
      // Execute all tool calls in this response
      const toolResults: OpenAI.Chat.ChatCompletionMessageParam[] = [];

      for (const toolCall of assistantMessage.tool_calls) {
        const toolName = toolCall.function.name;
        toolsUsed.push(toolName);

        let rawArgs: unknown;
        try {
          rawArgs = JSON.parse(toolCall.function.arguments);
        } catch {
          rawArgs = {};
        }

        const result = await executeToolCall(toolName, rawArgs, userId);
        const resultContent = JSON.stringify(result.success ? result.data : { error: result.error });

        toolResults.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: resultContent,
        });
      }

      // Add tool results to context and continue loop
      llmMessages.push(...toolResults);
      continue;
    }

    // No more tool calls — we have the final response
    finalReply = assistantMessage.content ?? 'I apologize, I could not generate a response.';
    break;
  }

  if (!finalReply) {
    finalReply = 'I processed your request but could not generate a final response. Please try again.';
  }

  // 5. Save assistant reply to DB
  const [savedMsg] = await Promise.all([
    conversationService.addMessage({
      conversationId: conv.id,
      userId,
      role: 'assistant',
      content: finalReply,
    }),
    conversationService.touchConversation(conv.id),
  ]);

  return {
    reply: finalReply,
    conversationId: conv.id,
    messageId: savedMsg.id,
    toolsUsed,
  };
}
