import React, { createContext, useState, useContext, useCallback } from 'react';
import ImageFullScreenPreview from '@/components/ImageFullScreenPreview';

interface ImageFullScreenContextType {
  openImagePreview: (options: {
    images: string[];
    initialIndex?: number;
  }) => void;
}

const ImageFullScreenContext = createContext<ImageFullScreenContextType | null>(
  null,
);

export const useImageFullScreen = (): ImageFullScreenContextType => {
  const context = useContext(ImageFullScreenContext);
  if (!context) {
    throw new Error(
      'useImageFullScreen must be used inside ImageFullScreenProvider',
    );
  }
  return context;
};

export const ImageFullScreenProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // State management
  const [isVisible, setIsVisible] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Function to open image preview
  const openImagePreview = useCallback(
    ({
      images,
      initialIndex = 0,
    }: {
      images: string[];
      initialIndex?: number;
    }) => {
      setImages(images);
      setCurrentIndex(initialIndex);
      setIsVisible(true);
    },
    [],
  );

  // Handle close event
  const handleClose = useCallback(() => {
    setIsVisible(false);
  }, []);

  return (
    <ImageFullScreenContext.Provider value={{ openImagePreview }}>
      {children}
      <ImageFullScreenPreview
        images={images}
        initialIndex={currentIndex}
        visible={isVisible}
        onClose={handleClose}
      />
    </ImageFullScreenContext.Provider>
  );
};
