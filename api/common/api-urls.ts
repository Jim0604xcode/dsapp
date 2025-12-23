interface API_URLS {
  GET_POST_TYPE: string;
  GET_POST_LIFE_MOMENT: string;
  GET_POST_LIFE_TRAJECTORY: string;
  FILE_UPLOAD: string;
  CREATE_LIFE_MOMENT: string;
  CREATE_LIFE_TRACK: string;
  DELETE_LIFE_MOMENT: string;
  DELETE_LIFE_TRAJECTORY: string;
  EDIT_LIFE_MOMENT: string;
  EDIT_LIFE_TRACK: string;
  CREATE_CUSTOM_POST_TYPE: string;
  GET_MY_LIFE_MOMENTS_BY_IDS: string;
  GET_MOOD_ANALYTICS: string;
  CREATE_MESSAGE_TO_YOU: string;
  EDIT_MESSAGE_TO_YOU: string;
  GET_HOMEPAGE_DATA: string;
  UPDATE_CUSTOM_POST_TYPE: string;
  DELETE_CUSTOM_POST_TYPE: string;
  GET_OSS_STS_TOKEN: string;
  CREATE_LIFE_MOMENT_REPLY: string;
  CREATE_LIFE_TRAJECTORY_REPLY: string;
  CREATE_SAY_TO_YOU_REPLY: string;
  GET_LIFE_MOMENT_REPLIES: string;
  GET_LIFE_TRAJECTORY_REPLIES: string;
  GET_SAY_TO_YOU_REPLIES: string;
  MODIFY_LIFE_MOMENT_REPLY: string;
  MODIFY_LIFE_TRAJECTORY_REPLY: string;
  MODIFY_GET_SAY_TO_YOU_REPLY: string;
  DELETE_LIFE_MOMENT_REPLY: string;
  DELETE_LIFE_TRAJECTORY_REPLY: string;
  DELETE_GET_SAY_TO_YOU_REPLY: string;
  GENERATE_AI_FEEDBACK_LIFE_MOMENT: string;
  GET_SHARED_LIFE_MOMENTS: string;
  GET_SHARED_MSG_TO_ME: string;
}

const API_URL: API_URLS = {
  GET_POST_TYPE: '/posts/get/custom_life_post_types',
  GET_POST_LIFE_MOMENT: '/posts/get/my_life_moments',
  GET_POST_LIFE_TRAJECTORY: '/posts/get/my_life_trajectories',
  FILE_UPLOAD: '/posts/file/upload',
  CREATE_LIFE_MOMENT: '/posts/create/life_moment',
  CREATE_LIFE_TRACK: '/posts/create/life_trajectory',
  DELETE_LIFE_MOMENT: '/posts/delete/life_moment',
  DELETE_LIFE_TRAJECTORY: '/posts/delete/life_trajectory',
  EDIT_LIFE_MOMENT: '/posts/edit/life_moment',
  EDIT_LIFE_TRACK: '/posts/edit/life_trajectory',
  CREATE_CUSTOM_POST_TYPE: '/posts/create/custom_life_post_types',
  GET_MY_LIFE_MOMENTS_BY_IDS: '/posts/get/my_life_moments',
  GET_MOOD_ANALYTICS: '/myLifeChart/mood_analytics',
  CREATE_MESSAGE_TO_YOU: '/posts/create/message_to_you',
  EDIT_MESSAGE_TO_YOU: '/posts/edit/message_to_you',
  GET_HOMEPAGE_DATA: '/posts/get/homepage_data',
  UPDATE_CUSTOM_POST_TYPE: '/posts/update/custom_life_post_types',
  DELETE_CUSTOM_POST_TYPE: '/posts/remove/custom_life_post_types',
  GET_OSS_STS_TOKEN: '/oss/sts-token',
  CREATE_LIFE_MOMENT_REPLY: '/replies/create/life_moment',
  CREATE_LIFE_TRAJECTORY_REPLY: '/replies/create/life_trajectory',
  CREATE_SAY_TO_YOU_REPLY: '/replies/create/message_to_you',
  GET_LIFE_MOMENT_REPLIES: '/posts/replies/life_moment',
  GET_LIFE_TRAJECTORY_REPLIES: '/posts/replies/life_trajectory',
  GET_SAY_TO_YOU_REPLIES: '/posts/replies/message_to_you',
  // GET_LIFE_MOMENT_REPLIES: '/replies/post/life_moment',
  // GET_LIFE_TRAJECTORY_REPLIES: '/replies/post/life_trajectory',
  // GET_SAY_TO_YOU_REPLIES: '/replies/post/message_to_you',
  MODIFY_LIFE_MOMENT_REPLY: '/replies',
  MODIFY_LIFE_TRAJECTORY_REPLY: '/replies',
  MODIFY_GET_SAY_TO_YOU_REPLY: '/replies',
  DELETE_LIFE_MOMENT_REPLY: '/replies',
  DELETE_LIFE_TRAJECTORY_REPLY: '/replies',
  DELETE_GET_SAY_TO_YOU_REPLY: '/replies',
  GENERATE_AI_FEEDBACK_LIFE_MOMENT:
    '/ai_feedback/generate_ai_feedback/life_moment',
  GET_SHARED_LIFE_MOMENTS: '/posts/get/shared_with_me/life_moments',
  GET_SHARED_MSG_TO_ME: '/posts/get/shared_with_me/msg_to_me',
};

export default API_URL;
