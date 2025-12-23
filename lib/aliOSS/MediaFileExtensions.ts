/* eslint-disable */
import { MediaFile } from '@/viewModels/createpost/type';

/**
 * 扩展的MediaFile类型，增加OSS远程文件支持
 */
export interface MediaFileExtended extends MediaFile {
  /**
   * 标记文件是否为远程文件
   */
  isRemote?: boolean;

  /**
   * OSS中的对象键
   */
  ossKey?: string;

  /**
   * 可选：OSS文件的额外元数据
   */
  ossMeta?: {
    bucket?: string;
    region?: string;
    size?: number;
    uploadTime?: string;
  };
}

/**
 * 检查MediaFile是否为远程文件
 * @param file MediaFile对象
 * @returns 是否为远程文件
 */
export const isRemoteFile = (file: MediaFile): boolean => {
  // 检查是否有isRemote标记
  if ((file as MediaFileExtended).isRemote) {
    return true;
  }

  // 通过URL判断
  if (file.uri && typeof file.uri === 'string') {
    // 检查是否为HTTP/HTTPS URL
    return file.uri.startsWith('http://') || file.uri.startsWith('https://');
  }

  return false;
};

/**
 * 将普通MediaFile对象转换为扩展类型
 * @param file MediaFile对象
 * @param ossKey OSS对象键
 * @param isRemote 是否为远程文件
 * @returns 扩展的MediaFile对象
 */
export const extendMediaFile = (
  file: MediaFile,
  ossKey?: string,
  isRemote: boolean = true,
): MediaFileExtended => {
  return {
    ...file,
    isRemote,
    ossKey: ossKey || undefined,
  };
};
