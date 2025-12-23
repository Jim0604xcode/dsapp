export enum AIFeedbackStatus {
  NA = 'NA',
  ALLOWED = 'ALLOWED',
  COMPLETED = 'COMPLETED',
  ERROR_SAFEGUARD = 'ERROR_SAFEGUARD',
  ERROR_MASKING = 'ERROR_MASKING',
  ERROR_AI_FEEDBACK = 'ERROR_AI_FEEDBACK',
  ERROR_OTHER = 'ERROR_OTHER',
}

export enum AIFeedbackLang {
  EN = 'en',
  SC = 'sc',
  TC = 'tc',
  OTHER = 'other',
}

export type AIFeedbackResponse = {
  ai_feedback_content: string | null;
  ai_feedback_status: AIFeedbackStatus | null;
  ai_feedback_hotline: boolean | null;
  ai_feedback_lang: AIFeedbackLang | null;
};
