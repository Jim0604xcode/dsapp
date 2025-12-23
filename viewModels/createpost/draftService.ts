/*eslint-disable*/
import { DraftPost, FormValues, PLOType, PostType } from './type';
import { PermissionsUser } from '@/api/posts/types';
import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import { setDraft, getDraft, removeDraft, getAllDrafts } from '@/lib/storage';

export type DRAFT_POST_TYPE =
  | LifeMomentItem
  | LifeTrajectoryItem
  | MessageToYouItem;

export const saveDraftPost = async (
  postType: PostType | PLOType,
  formValues: FormValues,
  subType?: string,
  draftPostId?: number | null,
  sharedToList?: PermissionsUser[],
): Promise<number> => {
  try {
    const draftId = draftPostId || Math.floor(Date.now() / 1000);

    const draftPost: DraftPost = {
      id: draftId,
      postType,
      subType,
      formValues: {
        ...formValues,
        status: 'draft',
      },
      lastUpdated: new Date().toISOString(),
      sharedToList,
    };

    setDraft(draftId, draftPost);
    emitDraftEvent('draftSaved');
    return draftId;
  } catch (error) {
    console.error('Save draft fail:', error);
    throw error;
  }
};

export const getDraftPostsByPostType = async (
  postType: Array<PostType | PLOType>,
): Promise<DraftPost[]> => {
  const allDrafts = await getAllDrafts();

  const filterData = allDrafts.filter((draft: DraftPost) => {
    return postType.includes(draft.postType as PostType | PLOType);
  });

  return filterData;
};
export const getDraftPostById = async (
  draftId: number,
): Promise<DraftPost | null> => {
  try {
    return getDraft(draftId);
  } catch (error) {
    console.error('Get draft fail:', error);
    throw error;
  }
};

// Minimal event emitter for draft events
export type DraftEvent = 'draftDeleted' | 'draftSaved';
type DraftEventListener = () => void;

const draftEventListeners: Record<DraftEvent, Set<DraftEventListener>> = {
  draftDeleted: new Set(),
  draftSaved: new Set(),
};

export const addDraftEventListener = (
  event: DraftEvent,
  listener: DraftEventListener,
) => {
  draftEventListeners[event].add(listener);
};

export const removeDraftEventListener = (
  event: DraftEvent,
  listener: DraftEventListener,
) => {
  draftEventListeners[event].delete(listener);
};

const emitDraftEvent = (event: DraftEvent) => {
  draftEventListeners[event].forEach(listener => listener());
};

export const deleteDraftPost = async (draftId: string): Promise<void> => {
  try {
    removeDraft(draftId);
    emitDraftEvent('draftDeleted');
  } catch (error) {
    console.error('Delete draft fail:', error);
    throw error;
  }
};
