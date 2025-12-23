/* eslint-disable */
/**
 * 阿里云OSS服务类型定义
 */

// STS临时授权返回的Token信息
export interface STSTokenResponse {
  accessKeyId: string;
  accessKeySecret: string;
  securityToken: string;
  expiration: string; // ISO日期格式
  region: string;
  bucket: string;
}

// OSS上传配置
export interface OSSUploadConfig {
  bucket: string;
  region: string;
  endpoint?: string; // 可选的自定义endpoint
}

// 文件上传进度回调
export interface ProgressCallback {
  (percent: number, checkpoint?: any): void;
}

// 上传参数
export interface UploadParams {
  file: Blob | File | { uri: string; type: string; name: string };
  key: string;
  onProgress?: ProgressCallback;
  stsToken?: STSTokenResponse;
  mimeType?: string;
}

// 上传结果
export interface UploadResult {
  url: string;
  key: string;
  etag?: string;
  status: number;
  success: boolean;
}

// 分片上传的检查点
export interface CheckpointData {
  uploadId: string;
  fileSize: number;
  partSize: number;
  partCount: number;
  uploadedParts: Array<{ number: number; etag: string }>;
}

// HTTP错误响应
export interface ErrorResponse {
  status: number;
  message: string;
  requestId?: string;
  code?: string;
}

// OSS全局配置
export interface OSSConfig {
  stsUrl: string; // 获取STS的API地址
  // ossRegion: string;
  // ossBucket: string;
  ossEndpoint?: string; // 可选的自定义endpoint
}
