export type FormState = {
  id?: number | null;
  content: string;
  updated_at: string;
};
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  describe_yourself_ten_sentences_id: number;
  content: string;
  updated_at: string;
};
