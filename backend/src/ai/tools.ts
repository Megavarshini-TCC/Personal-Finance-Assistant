import type OpenAI from 'openai';

/** All tools exposed to the LLM via OpenRouter function calling.
 *
 *  SECURITY NOTES:
 *  - userId is NEVER a parameter — always injected server-side
 *  - The LLM can only call these named tools; it cannot execute SQL or access DB
 *  - All arguments are validated with Zod before reaching any service
 */
export const financeTools: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'add_expense',
      description:
        'Add a new expense for the user. Use when the user says they spent money on something. ' +
        'Extract the amount in rupees, category, and date. ' +
        'If no date is mentioned, use today\'s date in YYYY-MM-DD format. ' +
        'Infer a reasonable category from context (e.g., "snacks" → "Snacks", "uber" → "Transportation").',
      parameters: {
        type: 'object',
        properties: {
          amountRupees: {
            type: 'number',
            description: 'Amount spent in Indian Rupees (e.g., 150.50 for ₹150.50)',
          },
          category: {
            type: 'string',
            description:
              'Expense category. Common options: Food & Dining, Transportation, Shopping, ' +
              'Entertainment, Health & Fitness, Utilities, Education, Travel, ' +
              'Personal Care, Snacks, Groceries, Other',
          },
          spentOn: {
            type: 'string',
            description: 'Date of expense in YYYY-MM-DD format (e.g., "2025-11-26")',
          },
          note: {
            type: 'string',
            description: 'Optional note or description of the expense',
          },
        },
        required: ['amountRupees', 'category', 'spentOn'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_expenses',
      description:
        'Retrieve a list of the user\'s expenses. Use when the user asks to see their expenses, ' +
        '"show me what I spent", "expenses from last week", etc.',
      parameters: {
        type: 'object',
        properties: {
          month: {
            type: 'string',
            description:
              'Filter by month in YYYY-MM format (e.g., "2025-11"). Omit to get all recent expenses.',
          },
          category: {
            type: 'string',
            description: 'Filter by specific category name.',
          },
          limit: {
            type: 'number',
            description: 'Maximum number of expenses to return (default: 20, max: 50)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_spending_summary',
      description:
        'Get a summary of total spending broken down by category for a specific month. ' +
        'Use when the user asks "how much did I spend this month", "what\'s my total spending", ' +
        '"what category did I spend most on", etc.',
      parameters: {
        type: 'object',
        properties: {
          month: {
            type: 'string',
            description: 'Month in YYYY-MM format (e.g., "2025-11")',
          },
        },
        required: ['month'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_budget',
      description:
        'Create or update a monthly budget for a specific category. ' +
        'ALWAYS use this tool when the user states or changes a budget, including natural phrases such as "my food budget is 3000", "set 3000 for food", or "I want to spend 3000 on food". ' +
        'Extract the amount and category. If the user does not specify a month, omit month; the server will use the current month. If a month is specified, use YYYY-MM.',
      parameters: {
        type: 'object',
        properties: {
          month: {
            type: 'string',
            description: 'Month in YYYY-MM format (e.g., "2025-11")',
          },
          category: {
            type: 'string',
            description: 'Budget category name',
          },
          amountRupees: {
            type: 'number',
            description: 'Budget amount in Indian Rupees',
          },
        },
        required: ['category', 'amountRupees'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_budgets',
      description:
        'List all budgets for a month along with actual spending and remaining amounts. ' +
        'Use when the user asks "show my budgets", "how are my budgets doing this month".',
      parameters: {
        type: 'object',
        properties: {
          month: {
            type: 'string',
            description: 'Month in YYYY-MM format (e.g., "2025-11")',
          },
        },
        required: ['month'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_budget_status',
      description:
        'Get the budget status for a specific category: how much was budgeted, spent, and remaining. ' +
        'Use when user asks "how much is left in my food budget", "am I over budget for shopping".',
      parameters: {
        type: 'object',
        properties: {
          month: {
            type: 'string',
            description: 'Month in YYYY-MM format (e.g., "2025-11")',
          },
          category: {
            type: 'string',
            description: 'The budget category to check',
          },
        },
        required: ['month', 'category'],
      },
    },
  },
];
