import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/components/ui';
import { AIFeedbackLang, AIFeedbackStatus } from '@/api/ai_feedback/types';
import { translate, TxKeyPath } from '@/lib';
import i18n from 'i18next';
import { Images } from '@/assets/images';
import { useMoodSupport } from '@/providers/MoodSupportProvider';

interface AIFeedbackProps {
  ai_feedback_status: AIFeedbackStatus | null;
  ai_feedback_content: string | null;
  ai_feedback_hotline?: boolean;
  ai_feedback_lang?: AIFeedbackLang | null;
  loading?: boolean;
  error?: string | null;
  onGenerateAIFeedback?: () => void;
  forDeadUser?: boolean;
}

export const AIFeedback: React.FC<AIFeedbackProps> = ({
  ai_feedback_status,
  ai_feedback_content,
  ai_feedback_hotline = false,
  ai_feedback_lang = null,
  loading = false,
  error = null,
  onGenerateAIFeedback,
  forDeadUser = false,
}) => {
  const { showSupportModal } = useMoodSupport();

  // Helper function to get translation with specific language
  const getTranslation = (key: TxKeyPath) => {
    if (ai_feedback_lang && ai_feedback_lang !== AIFeedbackLang.OTHER) {
      const langMap = {
        [AIFeedbackLang.EN]: 'en',
        [AIFeedbackLang.SC]: 'zh_hans',
        [AIFeedbackLang.TC]: 'zh_hk',
      };

      const targetLang = langMap[ai_feedback_lang];
      if (targetLang) {
        return i18n.t(key, { lng: targetLang });
      }
    }

    return translate(key);
  };

  // Don't render if no status or status is null/NA
  if (!ai_feedback_status || ai_feedback_status === AIFeedbackStatus.NA) {
    return null;
  }

  // Don't render for dead users if status is ALLOWED or there are errors
  if (
    forDeadUser &&
    (ai_feedback_status === AIFeedbackStatus.ALLOWED ||
      ai_feedback_status === AIFeedbackStatus.ERROR_MASKING ||
      ai_feedback_status === AIFeedbackStatus.ERROR_AI_FEEDBACK ||
      ai_feedback_status === AIFeedbackStatus.ERROR_OTHER ||
      error)
  ) {
    return null;
  }

  const renderBubbleContent = () => {
    // Show completed feedback content
    if (
      ai_feedback_status === AIFeedbackStatus.COMPLETED &&
      ai_feedback_content
    ) {
      return <Text style={styles.content}>{ai_feedback_content}</Text>;
    }

    // Show rejected feedback for ERROR_SAFEGUARD
    if (ai_feedback_status === AIFeedbackStatus.ERROR_SAFEGUARD) {
      return (
        <Text style={styles.content}>
          {getTranslation('post.aiFeedback.rejectedFeedback')}
        </Text>
      );
    }

    // Show loading state
    if (loading) {
      return (
        <Text style={styles.content}>
          {getTranslation('post.aiFeedback.analyzing')}
        </Text>
      );
    }

    // Show error state
    if (error) {
      console.log('Rendering AIFeedback with error:', error);
      return (
        <TouchableOpacity onPress={onGenerateAIFeedback} style={styles.button}>
          <Text style={styles.buttonText}>{error}</Text>
        </TouchableOpacity>
      );
    }

    // Show generate button for ALLOWED (but not for dead users)
    if (ai_feedback_status === AIFeedbackStatus.ALLOWED && !forDeadUser) {
      return (
        <TouchableOpacity onPress={onGenerateAIFeedback} style={styles.button}>
          <Text style={styles.buttonText}>
            {getTranslation('post.aiFeedback.generateButton')}
          </Text>
        </TouchableOpacity>
      );
    }

    // Show error message for error states (but not for dead users)
    if (
      (ai_feedback_status === AIFeedbackStatus.ERROR_MASKING ||
        ai_feedback_status === AIFeedbackStatus.ERROR_AI_FEEDBACK ||
        ai_feedback_status === AIFeedbackStatus.ERROR_OTHER) &&
      !forDeadUser
    ) {
      return (
        <TouchableOpacity onPress={onGenerateAIFeedback} style={styles.button}>
          <Text style={styles.buttonText}>
            {getTranslation('post.aiFeedback.error')}
          </Text>
        </TouchableOpacity>
      );
    }

    return null;
  };

  return (
    <View style={styles.wrapper}>
      <Image source={Images.SouliIcon} style={styles.souliImage} />
      <View style={styles.bubbleContainer}>
        <View style={styles.triangle} />
        <LinearGradient
          colors={[colors.bgLGLeft, '#C1D9FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.container}>
          {renderBubbleContent()}
          {
            // always show hotline button, TODO note that at this moment only -ve motion_rate will have ai_feedback, in future we may have +ve motion_rate with ai_feedback, then need to consider the motion_rate as well
            (ai_feedback_status == AIFeedbackStatus.COMPLETED ||
              ai_feedback_status == AIFeedbackStatus.ERROR_SAFEGUARD) && (
              <View style={styles.hotlineContainer}>
                {/* display hotline message if ai_feedback_hotline is true */}
                {ai_feedback_hotline && (
                  <Text style={styles.hotlineMsgContent}>
                    {getTranslation('post.aiFeedback.hotlineMessage')}
                  </Text>
                )}
                <TouchableOpacity
                  style={styles.hotlineButton}
                  onPress={showSupportModal}>
                  <Text style={{ fontSize: 36 }}>🛟</Text>
                </TouchableOpacity>
              </View>
            )
          }
        </LinearGradient>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    // marginTop: 8,
  },
  souliImage: {
    width: 42,
    height: 56,
    marginRight: 8,
  },
  bubbleContainer: {
    flex: 1,
    position: 'relative',
    marginTop: 8,
  },
  triangle: {
    position: 'absolute',
    left: -8,
    top: 8,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: colors.bgLGLeft,
    zIndex: 1,
  },
  container: {
    // flex: 1,
    padding: 12,
    borderRadius: 8,
  },
  content: {
    fontSize: 18,
    lineHeight: 24,
    color: colors.textColors.primary,
    fontWeight: '500',
  },
  hotlineMsgContent: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textColors.primary,
    fontWeight: '500',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A73E8',
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 0.5,
  },
  hotlineContainer: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  hotlineButton: {
    // width: 40,
    // height: 40,
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.textColors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});

export default AIFeedback;
