import type { ImageProps } from 'expo-image';
import { Image as NImage } from 'expo-image';
import { cssInterop } from 'nativewind';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';

export type ImgProps = ImageProps & {
  className?: string;
};

cssInterop(NImage, { className: 'style' });

export function Image({
  style,
  className,
  placeholder = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4',
  ...props
}: ImgProps) {
  const [loading, setLoading] = React.useState(true);
  return (
    <View
      style={{
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      <NImage
        className={className}
        placeholder={placeholder as string}
        style={style}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={() => setLoading(false)}
        {...props}
      />
      {loading && (
        <ActivityIndicator
          style={{ position: 'absolute' }}
          size="small"
          color="#999"
        />
      )}
    </View>
  );
}

export const preloadImages = (sources: string[]) => {
  NImage.prefetch(sources).catch(err =>
    console.error('Failed to preload images:', err),
  );
};
