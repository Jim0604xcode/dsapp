import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { translate } from '@/lib';

interface FilterBarProps {
  currentFilter: string;
  setFilter: (filter: string) => void;
  filterType: 'content' | 'date' | 'moment' | 'label';
}

const FilterBar = ({
  currentFilter,
  setFilter,
  filterType = 'content',
}: FilterBarProps) => {
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  // Different filter options based on filter type
  const getFilters = () => {
    switch (filterType) {
      case 'date':
        return [
          translate('post.filterBar.today'),
          translate('post.filterBar.thisWeek'),
          translate('post.filterBar.thisMonth'),
          translate('post.filterBar.thisYear'),
          translate('post.filterBar.all'),
        ];
      case 'moment':
        return [
          translate('post.filterBar.happy'),
          translate('post.filterBar.grateful'),
          translate('post.filterBar.sad'),
          translate('post.filterBar.angry'),
          translate('post.filterBar.surprised'),
        ];
      case 'label':
        return [
          translate('post.filterBar.family'),
          translate('post.filterBar.work'),
          translate('post.filterBar.health'),
          translate('post.filterBar.love'),
          translate('post.filterBar.friendship'),
          translate('post.filterBar.travel'),
          translate('post.filterBar.study'),
        ];
      case 'content':
      default:
        return [
          translate('post.filterBar.all'),
          translate('post.filterBar.image'),
          translate('post.filterBar.video'),
          translate('post.filterBar.audio'),
          translate('post.filterBar.text'),
        ];
    }
  };

  const filters = getFilters();

  const handleFilterPress = () => {
    setShowBottomSheet(true);
  };

  const handleSelectFilter = (filter: string) => {
    setFilter(filter);
    setShowBottomSheet(false);
  };

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        contentContainerStyle={styles.container}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={handleFilterPress}>
          <Text style={styles.filterButtonText}>{currentFilter}</Text>
          <Ionicons name="chevron-down" size={16} color="#555" />
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Sheet Modal */}
      <Modal
        transparent={true}
        visible={showBottomSheet}
        animationType="slide"
        onRequestClose={() => setShowBottomSheet(false)}>
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowBottomSheet(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.handle} />
            <Text style={styles.bottomSheetTitle}>
              {filterType === 'date'
                ? translate('post.filterBar.selectDate')
                : filterType === 'moment'
                  ? translate('post.filterBar.selectEmotion')
                  : filterType === 'label'
                    ? translate('post.filterBar.selectLabel')
                    : translate('post.filterBar.selectContentType')}
            </Text>
            <View style={styles.optionsContainer}>
              {filters.map(filter => (
                <TouchableOpacity
                  key={filter}
                  style={[
                    styles.optionButton,
                    currentFilter === filter && styles.selectedOption,
                  ]}
                  onPress={() => handleSelectFilter(filter)}>
                  <Text
                    style={[
                      styles.optionText,
                      currentFilter === filter && styles.selectedOptionText,
                    ]}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginHorizontal: 4,
    backgroundColor: '#f0f0f0',
  },
  selectedButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    fontSize: 14,
    color: '#555',
  },
  selectedButtonText: {
    color: '#fff',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterButtonText: {
    fontSize: 15,
    color: '#333',
    marginRight: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 15,
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  optionButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    margin: 5,
  },
  selectedOption: {
    backgroundColor: '#007AFF',
  },
  optionText: {
    fontSize: 15,
    color: '#333',
  },
  selectedOptionText: {
    color: '#fff',
  },
});

export default FilterBar;
