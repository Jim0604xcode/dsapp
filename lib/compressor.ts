/* eslint-disable */
import {
  Video,
  Image,
  Audio,
  download,
  getRealPath,
} from 'react-native-compressor';
import * as FileSystem from 'expo-file-system';
import { MediaFile } from '@/viewModels/createpost/type';

export type CompressResult = {
  success: boolean;
  compressedPath?: string;
  error?: string;
};

export async function compressFile(
  filePath: string,
  type: 'video' | 'image' | 'audio',
): Promise<CompressResult> {
  try {
    // Retrieve file size in bytes
    const stat = await FileSystem.getInfoAsync(filePath, { size: true });
    const sizeMB = stat.exists && stat.size ? stat.size / (1024 * 1024) : 0;
    if (type === 'video') {
      // Automatic Video Compression Like Whatsapp

      if (sizeMB > 8) {
        const compressedPath = await Video.compress(filePath, {
          compressionMethod: 'auto',
        });
        return { success: true, compressedPath };
      } else {
        return { success: true, compressedPath: filePath };
      }
    } else if (type === 'image') {
      // Automatic Image Compression Like Whatsapp
      if (sizeMB > 0.5) {
        const compressedPath = await Image.compress(filePath);
        return { success: true, compressedPath };
      } else {
        return { success: true, compressedPath: filePath };
      }
    } else if (type === 'audio') {
      const result = await Audio.compress(filePath, { quality: 'medium' });
      return { success: true, compressedPath: result };
    } else {
      return { success: false, error: 'not supported file type' };
    }
  } catch (error: unknown) {
    return { success: false, error: (error as string) || 'compress failed' };
  }
}

export async function batchCompressFiles(
  files: MediaFile[] = [],
  type: 'video' | 'image' | 'audio',
): Promise<MediaFile[]> {
  return Promise.all(
    files.map(async file => {
      const res = await compressFile(file.uri, type);
      if (res.success && res.compressedPath) {
        return {
          ...file,
          uri: res.compressedPath,
        };
      } else {
        return file;
      }
    }),
  );
}

export async function downloadFile(url: string) {
  try {
    if (url.startsWith('file://')) {
      return url;
    }
    const downloadFileUrl = await download(url, progress => {});

    return downloadFileUrl;
  } catch (error) {
    console.error(error);
  }
}

export async function removeFile(downloadFile: string) {
  try {
    const realPath = await getRealPath(downloadFile, 'image');

    // 檢查文件是否存在
    const fileInfo = await FileSystem.getInfoAsync(realPath);
    if (!fileInfo.exists) {
      return realPath;
    }

    // 確保文件不是目錄並且有效
    if (!fileInfo.isDirectory && fileInfo.size > 0) {
      await FileSystem.deleteAsync(realPath);
    } else {
      console.error('File is not valid or is a directory:', realPath);
    }
    return realPath;
  } catch (error) {
    console.error('Error in getImageRealPath:', error);
    throw error;
  }
}
