/* eslint-disable */
import { client } from '../common';
import API_URL from '../common/api-urls';
import { AIFeedbackStatus, AIFeedbackLang } from '@/api/ai_feedback/types';

// Type definitions for file upload
export interface GenerateAIFeedbackResponse {
  ai_feedback_content: string;
  ai_feedback_status: AIFeedbackStatus;
  ai_feedback_hotline: boolean;
  ai_feedback_lang: AIFeedbackLang | null;
}

export const generateAIFeedbackForLifeMoment = async (
  postId: string,
): Promise<GenerateAIFeedbackResponse> => {
  const apiUrl = API_URL.GENERATE_AI_FEEDBACK_LIFE_MOMENT + '/' + postId;

  try {
    const response = await client.get<GenerateAIFeedbackResponse>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};
