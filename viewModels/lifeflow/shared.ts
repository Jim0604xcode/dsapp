import { Alert } from 'react-native';
import { FilterType } from './types';
import { FilterButtonProps } from '@/components/ui/HorizontalFilterBar';

// Define modal interface
interface ModalController {
  present: () => void;
  dismiss: () => void;
}

// Define filter option interface
interface FilterOption {
  id: string;
  label: string;
  onPress?: () => void;
}

/**
 * Creates a filter button handler function
 */
export const createFilterButtonHandler = (
  dateModal: ModalController,
  otherModals: Record<string, ModalController>,
): ((filterType: string) => void) => {
  return (filterType: string) => {
    if (filterType === 'date') {
      dateModal.present();
      return;
    }

    const modal = otherModals[filterType];
    if (modal) {
      modal.present();
    }
  };
};

/**
 * Creates a standardized error handler for lifeflow components
 */
export const createErrorHandler = (context: string) => (error: unknown) => {
  if (error) {
    console.error(`Error in ${context}:`, error);
    Alert.alert('Error', `Failed to load ${context}. Please try again later.`);
  }
};

/**
 * Adds press handlers to filter options
 */
export const addFilterPressHandlers = (
  baseOptions: FilterOption[],
  filterMapping: Record<number, FilterType>,
  handleFilterPress: (type: FilterType) => void,
): FilterOption[] => {
  return baseOptions.map((option, index) => ({
    ...option,
    onPress: () => handleFilterPress(filterMapping[index] || FilterType.DATE),
  }));
};

/**
 * Converts FilterOption array to FilterButtonProps array and adds press handlers
 */
export const addFilterPressHandlersForButtons = (
  baseOptions: FilterButtonProps[],
  filterMapping: Record<number, FilterType>,
  handleFilterPress: (type: FilterType) => void,
): FilterButtonProps[] => {
  return baseOptions.map((option, index) => ({
    ...option,
    onPress: () => handleFilterPress(filterMapping[index] || FilterType.DATE),
  }));
};
