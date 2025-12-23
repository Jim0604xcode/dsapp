/* eslint-disable */
import API_URL from '@/api/common/api-urls';
import { OSSConfig } from './types';

// 获取OSS配置的环境变量或默认值
export const getOSSConfig = (): OSSConfig => {
  return {
    // 此处放置你的STS获取API地址
    stsUrl: API_URL.GET_OSS_STS_TOKEN,

    // OSS区域，例如：oss-cn-hangzhou、oss-cn-beijing等
    // ossRegion: 'oss-ap-southeast-1',
    // deppsoul-uat.oss-ap-southeast-1.aliyuncs.com
    // deppsoul-uat.ap-southeast-1.aliyuncs.com
    // OSS存储桶名称
    // ossBucket: 'deppsoul-uat',

    // 可选：自定义OSS端点，如果有的话
    // ossEndpoint: 'https://custom-endpoint.com'
  };
};

/**
 * 根据文件类型获取OSS路径分类
 * @param fileType 文件类型 ('video', 'image', 'audio', 等)
 * @returns OSS路径分类 ('videos', 'images', 'voices_msg')
 */
export const getOSSPathCategory = (fileType: string): string => {
  switch (fileType.toLowerCase()) {
    case 'video':
      return 'videos';
    case 'image':
      return 'images';
    case 'audio':
    case 'voice':
      return 'voices_msg';
    default:
      return 'others';
  }
};

/**
 * 生成OSS对象存储路径
 * 格式: {user_id}/{category}/{timestamp}{filename}
 * 注意：阿里云OSS对对象名称有特定要求
 *
 * @param filename 文件名
 * @param fileType 文件类型 ('video', 'image', 'audio', 等)
 * @param userId 用户ID，默认从全局状态获取
 * @returns OSS路径
 */
export const generateOSSPath = (
  filename: string,
  fileType: string,
  userId?: string,
): string => {
  // 获取用户ID
  const userIdToUse = userId || 'user_placeholder'; // 实际项目中应从用户状态或存储中获取

  // 获取文件类型对应的路径分类
  const category = getOSSPathCategory(fileType);

  // 获取Unix时间戳
  const timestamp = Math.floor(Date.now() / 1000);

  // 清理文件名 (移除路径和特殊字符)
  const safeFilename =
    filename
      .split('/')
      .pop()
      ?.replace(/[^\w.-]/g, '') || `file-${timestamp}`;

  // 确保文件名不超过255个字符（阿里云OSS限制）
  const maxFilenameLength =
    255 - (userIdToUse.length + category.length + String(timestamp).length + 3); // 3 for slashes
  const truncatedFilename =
    safeFilename.length > maxFilenameLength
      ? safeFilename.substring(0, maxFilenameLength)
      : safeFilename;

  // 构建完整路径 - 确保格式符合阿里云OSS要求
  const path = `${userIdToUse}/${category}/${timestamp}-${truncatedFilename}`;

  // 验证路径是否合法（阿里云OSS对象名称不能以/开头）
  if (path.startsWith('/')) {
    return path.substring(1);
  }

  return path;
};

// 获取OSS完整URL
export const getFullOSSUrl = (
  key: string,
  config: OSSConfig,
  bucket: string,
  region: string,
): string => {
  const endpoint =
    config.ossEndpoint || `https://${bucket}.${region}.aliyuncs.com`;
  return `${endpoint}/${key}`;
};

// 获取上传目标URL
export const getUploadUrl = (
  config: OSSConfig,
  bucket: string,
  region: string,
): string => {
  return config.ossEndpoint || `https://${bucket}.${region}.aliyuncs.com`;
};
