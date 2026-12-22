/** Input limits shared by the forms and the API, so people see them before the server has to refuse. */
export const LIMITS = {
  body: 10_000,
  idea: 500,
  caption: 1200,
  message: 400,
  historyItems: 6,
  historyItem: 900,
} as const;
