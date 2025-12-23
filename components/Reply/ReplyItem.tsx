import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from '@/components/ui';
import { ReplierInfo } from '@/api/replies/createReplyServices';
import { ReplyItemType } from '@/viewModels/createReply/type';
import { translate } from '@/lib';
import { Ionicons } from '@expo/vector-icons';

interface ReplyItemProps {
  reply: ReplyItemType;
  repliersInfo: Record<string, ReplierInfo>;
  self_user_id: string | null | undefined;
  onReplyClick?: (reply: ReplyItemType) => void;
  onLongPress?: (reply: ReplyItemType) => void;
  selected_reply_master_id?: number;
  forDeadUser?: boolean;
}

export const ReplyItem = ({
  reply,
  repliersInfo,
  self_user_id,
  onReplyClick,
  onLongPress,
  selected_reply_master_id,
  forDeadUser = false,
}: ReplyItemProps) => {
  const replierInfo = repliersInfo[reply.user_id];
  const my_own_reply =
    self_user_id != null ? reply.user_id === self_user_id : false;
  return (
    // for the first reply in the chain, display with special background
    <TouchableOpacity
      className={`
        ${
          reply.parent_reply_master_id === null
            ? 'p-3 bg-gray-50 rounded-lg'
            : ''
        } 
      `}
      onLongPress={() => onLongPress?.(reply)}
      delayLongPress={300}
      activeOpacity={1}>
      {/* display self reply on the right side, other reply on the left side */}
      <View
        className={`flex-row items-center mb-1 ${my_own_reply ? 'justify-end' : ''}`}>
        {my_own_reply ? (
          // no need to display self profile picture
          <></>
        ) : (
          <>
            <Image
              source={{ uri: replierInfo.picture }}
              className="w-8 h-8 rounded-full mr-3"
            />
            <Text className="text-sm font-base_500 text-textColors-primary">
              {replierInfo.first_name} {replierInfo.last_name}
            </Text>
          </>
        )}
      </View>
      <View className={`flex-1 ${my_own_reply ? 'items-end' : ''}`}>
        <View
          className={my_own_reply ? 'bg-blue-400 rounded-lg p-2' : ''}
          style={
            selected_reply_master_id === reply.reply_master_id
              ? { backgroundColor: 'rgba(147, 197, 253, 0.3)' }
              : undefined
          }>
          <Text
            className={`text-sm mb-1 
            ${my_own_reply ? 'text-white text-right' : 'text-textColors-secondary'}`}
            style={
              selected_reply_master_id === reply.reply_master_id
                ? { color: '#1d4ed8' }
                : undefined
            }>
            {reply.content}
          </Text>
          <Text
            className={`text-xs ${my_own_reply ? 'text-blue-100 text-right' : 'text-gray-400'}`}
            style={
              selected_reply_master_id === reply.reply_master_id
                ? { color: '#070708ff' }
                : undefined
            }>
            {new Date(reply.created_at).toLocaleString()}
          </Text>
        </View>
        {(!reply.children || reply.children.length === 0) && !forDeadUser && (
          // it is the last one in this chain
          <View className="mt-1">
            <TouchableOpacity
              className="self-start bg-blue-100 rounded-full px-3 py-1"
              onPress={() => onReplyClick?.(reply)}>
              {/* display a "+" button if it is from the currecnt user, otherwise display reply button */}
              {my_own_reply ? (
                <Ionicons name="add" size={16} color="#1d4ed8" />
              ) : (
                <Text className="text-xs text-blue-700">
                  {translate('post.postCard.Response')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
      {reply.children && reply.children.length > 0 && (
        <View className="mt-2">
          {reply.children.map(childReply => (
            <ReplyItem
              key={childReply.reply_master_id}
              reply={childReply}
              repliersInfo={repliersInfo}
              onReplyClick={onReplyClick}
              onLongPress={onLongPress}
              self_user_id={self_user_id}
              selected_reply_master_id={selected_reply_master_id}
              forDeadUser={forDeadUser}
            />
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};
