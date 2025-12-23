/* eslint-disable */
/**
 * 阿里云OSS文件上传服务
 */

// 导出主要功能
export { uploadFile, uploadLargeFile, initiateMultipartUpload } from './upload';
export {
  getSTSToken,
  generatePolicy,
  generateSignature,
  clearTokenCache,
} from './auth';
export {
  getOSSConfig,
  generateOSSPath,
  getFullOSSUrl,
  getOSSPathCategory,
} from './config';

// 导出类型
export * from './types';

/**
 * 提供统一的上传文件接口
 */
import { uploadFile, uploadLargeFile } from './upload';
import { generateOSSPath } from './config';
import { UploadParams, UploadResult } from './types';
import { MediaFile } from '@/viewModels/createpost/type';

/**
 * 上传媒体文件到OSS
 * @param file MediaFile对象
 * @param userId 用户ID (可选，默认从全局状态获取)
 * @returns 上传结果
 */
export const uploadMediaToOSS = async (
  file: MediaFile,
  userId?: string,
): Promise<UploadResult> => {
  // 文件名回退处理
  const fileName =
    file.name || `file-${Date.now()}.${file.type === 'video' ? 'mp4' : 'jpg'}`;

  // 生成OSS路径，根据文件类型自动分类
  const key = generateOSSPath(fileName, file.type, userId);

  // 准备上传参数
  const params: UploadParams = {
    file: {
      uri: file.uri,
      name: fileName,
      type:
        file.mimeType || (file.type === 'video' ? 'video/mp4' : 'image/jpeg'),
    },
    key,
    mimeType:
      file.mimeType || (file.type === 'video' ? 'video/mp4' : 'image/jpeg'),
  };

  // 上传文件
  try {
    return await uploadFile(params);
  } catch (error) {
    console.error('上传媒体文件失败:', error);
    throw error;
  }
};

/**
 * 上传多个媒体文件到OSS
 * @param files MediaFile对象数组
 * @param userId 用户ID (可选，默认从全局状态获取)
 * @returns 上传结果数组
 */
export const uploadMediaFilesToOSS = async (
  files: MediaFile[],
  userId?: string,
): Promise<UploadResult[]> => {
  try {
    return await Promise.all(files.map(file => uploadMediaToOSS(file, userId)));
  } catch (error) {
    console.error('批量上传文件失败:', error);
    throw error;
  }
};
