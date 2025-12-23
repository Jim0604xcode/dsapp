import * as FileSystem from 'expo-file-system';

export const getFileSize = async (uri: string): Promise<number> => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    return fileInfo.exists ? fileInfo.size : 0;
  } catch (error) {
    console.error('getFileSize error:', error);
    return 0;
  }
};
