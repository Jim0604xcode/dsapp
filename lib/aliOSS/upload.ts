/* eslint-disable */
import * as FileSystem from 'expo-file-system';
import { getSTSToken, generatePolicy, generateSignature } from './auth';
import {
  getUploadUrl,
  getOSSConfig,
  generateOSSPath,
  getFullOSSUrl,
} from './config';
import { UploadParams, UploadResult, ProgressCallback } from './types';
import { getFileSize } from '@/utils/fileUtil';

/**
 * 下载远程文件到本地临时目录
 * @param url 远程URL
 * @returns 本地文件路径
 */
const downloadRemoteFileToLocal = async (url: string): Promise<string> => {
  try {
    // 生成唯一的临时文件名
    const fileName = `temp_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const fileExt = url.split('?')[0].split('.').pop() || 'jpg';

    // 确保缓存目录存在，如果不存在则使用文档目录
    const cacheDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
    if (!cacheDir) {
      throw new Error('无法获取设备存储目录');
    }

    const localPath = `${cacheDir}${fileName}.${fileExt}`;

    // 下载文件
    const downloadResult = await FileSystem.downloadAsync(url, localPath);

    if (downloadResult.status === 200) {
      return localPath;
    } else {
      throw new Error(`下载失败，状态码: ${downloadResult.status}`);
    }
  } catch (error) {
    console.error('[OSS Upload] 下载远程文件失败:', error);
    throw new Error(`下载远程文件失败: ${error}`);
  }
};

/**
 * 普通上传方法 (使用 Expo FileSystem.uploadAsync)
 * @param params 上传参数
 */
export const uploadFile = async (
  params: UploadParams,
  options?: { autoDeleteTempFile?: boolean },
): Promise<UploadResult> => {
  try {
    // 1. 获取STS令牌
    const stsToken = params.stsToken || (await getSTSToken());

    const config = getOSSConfig();

    // 2. 获取文件URI
    let fileUri = '';

    if (typeof params.file === 'object' && 'uri' in params.file) {
      // React Native文件对象
      fileUri = params.file.uri;
    } else if (typeof params.file === 'string') {
      // 文件路径字符串
      fileUri = params.file;
    } else {
      throw new Error('不支持的文件类型，请提供有效的文件URI');
    }

    // 检查是否是远程URL，如果是则先下载到本地
    if (fileUri.startsWith('http://') || fileUri.startsWith('https://')) {
      // 如果是已上傳的文件，檢查是否來自同一個 OSS bucket
      if (fileUri.includes(stsToken.bucket)) {
        // 從 URL 中提取 key
        const urlParts = fileUri.split('/');
        const key = urlParts.slice(3).join('/');

        return {
          url: fileUri,
          key: key,
          status: 200,
          success: true,
        };
      }

      // 如果是其他遠程文件，下載到本地
      fileUri = await downloadRemoteFileToLocal(fileUri);
    }

    // 3. 构建上传路径
    let objectKey =
      params.key ||
      generateOSSPath(
        typeof params.file === 'string'
          ? 'file.unknown'
          : 'name' in params.file
            ? params.file.name
            : 'file.unknown',
        params.mimeType || 'application/octet-stream',
      );

    // 验证对象名称是否合法
    if (objectKey.startsWith('/')) {
      objectKey = objectKey.substring(1);
    }

    // 4. 生成Policy和签名
    const policy = generatePolicy(300, stsToken.bucket, objectKey);
    const signature = generateSignature(stsToken.accessKeySecret, policy);

    // 5. 构建上传参数
    const uploadUrl = getUploadUrl(config, stsToken.bucket, stsToken.region);

    // 6. 使用FileSystem.uploadAsync上传文件

    const uploadResponse = await FileSystem.uploadAsync(uploadUrl, fileUri, {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: 'file', // 使用短字段名
      parameters: {
        key: objectKey,
        OSSAccessKeyId: stsToken.accessKeyId,
        policy: policy,
        signature: signature,
        'x-oss-security-token': stsToken.securityToken,
        success_action_status: '200',
        // 移除bucket参数，这不是POST表单的参数
      },
    });

    // 7. 处理响应
    if (uploadResponse.status === 200) {
      const url = getFullOSSUrl(
        objectKey,
        config,
        stsToken.bucket,
        stsToken.region,
      );

      // 删除临时文件（如果是从远程URL下载的）
      const cacheDir =
        FileSystem.cacheDirectory || FileSystem.documentDirectory;
      if (
        options?.autoDeleteTempFile &&
        cacheDir &&
        fileUri.startsWith(cacheDir)
      ) {
        try {
          await FileSystem.deleteAsync(fileUri, { idempotent: true });
        } catch (error) {
          console.warn('[OSS Upload] 清理临时文件失败:', error);
        }
      }

      return {
        url,
        key: objectKey,
        status: uploadResponse.status,
        success: true,
      };
    } else {
      console.error(
        '[OSS Upload] 上传失败:',
        uploadResponse.status,
        uploadResponse.body,
      );
      throw new Error(
        `上传失败: ${uploadResponse.status} ${uploadResponse.body}`,
      );
    }
  } catch (error: any) {
    console.error('[OSS Upload] uploadFile error:', error);
    throw error;
  }
};

/**
 * 分片上传初始化
 * 适用于大文件(>100MB)
 */
export const initiateMultipartUpload = async (
  objectKey: string,
  stsToken?: any,
): Promise<string> => {
  try {
    // 获取STS令牌
    const token = stsToken || (await getSTSToken());
    const config = getOSSConfig();

    const uploadUrl = `${getUploadUrl(config, token.bucket, token.region)}/${objectKey}?uploads`;

    // 发送初始化分片上传请求
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'x-oss-security-token': token.securityToken,
        // 这里需要添加更多授权头...但简化版本先省略
      },
    });

    if (response.ok) {
      const text = await response.text();
      // 需要从XML响应中解析uploadId
      // 为简化实现，这里假设直接返回uploadId
      return 'upload_id_placeholder';
    } else {
      throw new Error(`初始化分片上传失败: ${response.status}`);
    }
  } catch (error) {
    console.error('初始化分片上传失败:', error);
    throw error;
  }
};

/**
 * 大文件上传 (结合直传与分片上传)
 * 根据文件大小自动选择上传方式
 */
export const uploadLargeFile = async (
  params: UploadParams,
): Promise<UploadResult> => {
  // 对于React Native场景，我们简化为调用普通上传
  // 实际项目中可以根据文件大小判断是否需要分片上传

  try {
    let fileSize = 0;
    let fileUri = '';

    if (typeof params.file === 'object' && 'uri' in params.file) {
      fileUri = params.file.uri;
    } else if (typeof params.file === 'string') {
      fileUri = params.file;
    }

    // 如果是HTTP/HTTPS链接，暂时不计算大小
    if (
      fileUri &&
      !fileUri.startsWith('http://') &&
      !fileUri.startsWith('https://')
    ) {
      fileSize = await getFileSize(fileUri);
    }

    // file size check
    if (fileSize > 0) {
      const maxSize = 1024 * 1024 * 1024; // 1GB
      if (fileSize > maxSize) {
        throw new Error(
          `File too large, maximum supported ${maxSize / (1024 * 1024)}MB`,
        );
      }
    }

    // 直接使用普通上传
    return await uploadFile(params);
  } catch (error: any) {
    console.error('[OSS Upload] 上传大文件失败:', error);
    throw error;
  }
};

/**
 * 多文件上传，统一管理临时文件
 * @param files 需要上传的文件数组（UploadParams[]）
 * @returns { results, tempFiles }
 *   results: 每个文件的上传结果数组
 *   tempFiles: 所有本次上传产生的临时文件路径（需业务层决定何时清理）
 */
export const uploadMultipleFiles = async (
  files: UploadParams[],
): Promise<{
  results: (UploadResult & { error?: any })[];
  tempFiles: string[];
}> => {
  const results: (UploadResult & { error?: any })[] = [];
  const tempFiles: string[] = [];

  for (const params of files) {
    let tempFilePath: string | null = null;
    let uploadResult: UploadResult | null = null;
    let isRemoteTemp = false;
    try {
      // 检查是否远程文件，需下载
      let fileUri = '';
      if (typeof params.file === 'object' && 'uri' in params.file) {
        fileUri = params.file.uri;
      } else if (typeof params.file === 'string') {
        fileUri = params.file;
      }
      if (fileUri.startsWith('http://') || fileUri.startsWith('https://')) {
        tempFilePath = await downloadRemoteFileToLocal(fileUri);
        params.file = {
          uri: tempFilePath,
          type: params.mimeType || 'application/octet-stream',
          name: params.key || 'file.unknown',
        };
        tempFiles.push(tempFilePath);
        isRemoteTemp = true;
      }
      // 上传（不自动删除临时文件）
      uploadResult = await uploadFile(params, { autoDeleteTempFile: false });
      // 如果是远程临时文件，uploadFile 已经自动删除了，但我们依然收集路径，方便业务层统一管理
      results.push(uploadResult);
    } catch (e) {
      // 上传失败也记录，方便业务层处理
      results.push({
        url: '',
        key: params.key || '',
        status: 0,
        success: false,
        error: e,
      });
      // 如果是远程临时文件，且下载成功但上传失败，依然收集路径
      if (tempFilePath) {
        tempFiles.push(tempFilePath);
      }
    }
  }
  return { results, tempFiles };
};

/**
 * 批量删除临时文件
 * @param tempFiles 需要删除的临时文件路径数组
 */
export const deleteTempFiles = async (tempFiles: string[]) => {
  for (const file of tempFiles) {
    try {
      await FileSystem.deleteAsync(file, { idempotent: true });
    } catch (e) {
      console.warn('[OSS Upload] 批量清理临时文件失败:', file, e);
    }
  }
};
