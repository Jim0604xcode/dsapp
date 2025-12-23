export type FormState = {
  id?: number | null;
  picture: string;
  ago: number;
  updated_at: string;
};
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};

export type ResData = {
  favorite_headshot_id: number;
  picture: string;
  ago: number;
  updated_at: string;
};
