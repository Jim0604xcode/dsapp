import { PostSearchText } from '@/viewModels/lifeflow/types';
import { AIFeedbackResponse } from '@/api/ai_feedback/types';

export type CommonPostRequestParams = {
  create_from: string;
  create_to: string;
  min_motion_rate: number;
  max_motion_rate: number;
  post_type_code: string[] | [];
  custom_post_type_id: string[] | [];
  page: number;
  page_size: number;
  search_text: PostSearchText;
  deaduserID: string | null;
};

// Common base types
export type PermissionsUser = {
  id: number;
  user_id: string;
  phone_number_prefix: number;
  phone_number: number;
  first_name: string;
  last_name: string;
};

type PostMasterBase = {
  title: string;
  content: string;
  start_date: string; // datetime as string in TS
  end_date: string;
  motion_rate: number;
  images_name: string[];
  videos_name: string[];
  voices_name: string[];
  updated_at: string;
};

type MediaResponse = {
  images_url: string[];
  videos_url: string[];
  voices_url: string[];
};

type LifeMomentBase = {
  weather: string | null;
  participants: string | null;
  restaurant_name: string | null;
  food_name: string | null;
  academic_work_interest: string | null;
  school_score: string | null;
  age: number | null;
  post_type_code: string;
  custom_post_type_id: number | null;
  location: string | null;
};

type LifeTrajectoryBase = {
  post_type_code: string;
  age: number;
  custom_post_type_id: number | null;
};

type MessageToYouBase = {
  post_type_code: string;
  when_can_read_the_post: string | null;
};

export type PostOwner = {
  formattedName: string | null;
  standardAttributes: {
    family_name: string | null;
    given_name: string | null;
    birthdate: string | null;
    gender: string | null;
    picture: string | null;
  };
};

// Response models for the three post types
export type LifeMomentItem = LifeMomentBase &
  PostMasterBase &
  MediaResponse &
  AIFeedbackResponse & {
    id: number;
    shared_to_list: PermissionsUser[] | null;
    total_replies: number;
    shared_replies_count: number;
    postOwner: PostOwner | 'REQUESTER' | 'DELETED_ACCOUNT_USER';
  };

export type LifeTrajectoryItem = LifeTrajectoryBase &
  PostMasterBase &
  MediaResponse & {
    id: number;
    shared_to_list: PermissionsUser[] | null;
    total_replies: number;
    shared_replies_count: number;
    postOwner: PostOwner | 'REQUESTER' | 'DELETED_ACCOUNT_USER';
  };

export type MessageToYouItem = MessageToYouBase &
  PostMasterBase &
  MediaResponse & {
    id: number;
    shared_to_list: PermissionsUser[] | null;
    total_replies: number;
    shared_replies_count: number;
    postOwner: PostOwner | 'REQUESTER' | 'DELETED_ACCOUNT_USER';
  };

export type PostResponse =
  | LifeMomentItem[]
  | LifeTrajectoryItem[]
  | MessageToYouItem[];

export type PermissionGroup = {
  id: number;
  group_name: string;
  created_at: string;
};

export type PermissionGroupWithMembers = {
  group: PermissionGroup;
  members: PermissionsUser[];
};

export type PermissionsGroupsResponse = {
  groups: PermissionGroupWithMembers[];
};

export type CreatePermissionsGroupsResponse = {
  group_id: number;
};

export type UserAddOrEditPermissionInfoResponse = {
  user_ids: [string];
};

export type CommonNoDataResponse = Record<string, never>;

export interface GroupData {
  group_name: string;
  group_id: number;
  selected_user_is_exist: boolean;
  pgm_row_id: number | null;
}
export interface UserData {
  user_id: string;
  first_name: string;
  last_name: string;
  phone_number_prefix: string | number;
  phone_number: string | number;
}
export type ReqParams = {
  groupData: Array<{
    pgm_row_id: number | null;
    group_id: number;
    selected_user_is_exist: boolean;
  }>;
  selected_user_data: UserData;
};
