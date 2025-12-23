import React from 'react';
import { View, Button, Text } from '@/components/ui';
import { translate } from '@/lib';
import HighLightTitle from './ui/HighLightTitle';

const Empty: React.FC<{
  readonly: boolean;
  handleAddNew?: () => void;
  isHighLigthTitle: boolean;
  emptyTitle: string;
  isEmptySubtitle: boolean;
  emptySubtitle: string;
}> = ({
  readonly,
  handleAddNew,
  isHighLigthTitle,
  emptyTitle,
  isEmptySubtitle,
  emptySubtitle,
}) => {
  return (
    <View className="flex-1 justify-center items-center p-5">
      <View className="flex items-center justify-center gap-4 my-auto">
        <Text className="text-[rgba(0,0,0,0.84)] text-sm font-medium text-center">
          {emptyTitle}
        </Text>

        {!readonly && !isEmptySubtitle && (
          <>
            {isHighLigthTitle ? (
              <HighLightTitle caption={emptySubtitle} />
            ) : (
              <Text className="text-[rgba(0,0,0,0.6)] text-sm font-medium text-center">
                {emptySubtitle}
              </Text>
            )}

            <Button
              label={translate('common.button.add')}
              onPress={handleAddNew}
              variant="default"
            />
          </>
        )}
      </View>
    </View>
  );
};

export default React.memo(Empty);
