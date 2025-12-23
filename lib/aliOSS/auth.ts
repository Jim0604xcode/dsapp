/* eslint-disable */
import { STSTokenResponse } from './types';
import { getOSSConfig } from './config';

import CryptoJS from 'crypto-js';
import { client } from '@/api/common/client';

// 缓存的Token信息
let cachedToken: STSTokenResponse | null = null;
let tokenExpiration: Date | null = null;

/**
 * 判断STS Token是否过期
 */
const isTokenExpired = (): boolean => {
  if (!cachedToken || !tokenExpiration) {
    return true;
  }

  // 提前5分钟认为令牌过期，避免临界问题
  const expirationBuffer = 5 * 60 * 1000;
  return Date.now() + expirationBuffer > tokenExpiration.getTime();
};

/**
 * 获取STS临时授权Token
 * 实现缓存机制，避免频繁获取
 */
export const getSTSToken = async (): Promise<STSTokenResponse> => {
  try {
    if (cachedToken && !isTokenExpired()) {
      return cachedToken;
    }

    // 通过API获取新的Token
    const config = getOSSConfig();

    try {
      // 尝试使用client
      const response = await client.get<STSTokenResponse>(config.stsUrl);

      if (response && response.data) {
        // 保存Token和过期时间
        cachedToken = response.data;
        tokenExpiration = new Date(response.data.expiration);

        return response.data;
      } else {
        throw new Error('获取STS Token响应格式错误');
      }
    } catch (clientError: any) {
      // 如果client方式失败，尝试使用fetch
      console.error(
        '[OSS Auth] client获取失败，尝试使用fetch:',
        clientError.message,
      );

      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL;

      const fullUrl = `${baseUrl}${config.stsUrl}`;

      const response = await fetch(fullUrl);

      if (!response.ok) {
        throw new Error(
          `获取STS Token失败: ${response.status} ${response.statusText}`,
        );
      }

      const token: STSTokenResponse = await response.json();

      // 保存Token和过期时间
      cachedToken = token;
      tokenExpiration = new Date(token.expiration);

      return token;
    }
  } catch (error: any) {
    console.error('[OSS Auth] 获取STS Token失败:', error);
    // Alert.alert('错误', `获取上传授权失败: ${error.message || '未知错误'}`);

    throw error;
  }
};

/**
 * 清除缓存的令牌
 */
export const clearTokenCache = (): void => {
  cachedToken = null;
  tokenExpiration = null;
};

/**
 * 生成OSS上传策略
 * 参考：https://help.aliyun.com/document_detail/31988.html
 * @param objectKey 对象名称（可选）
 */
export const generatePolicy = (
  expirationSeconds: number = 300,
  bucket: string,
  objectKey?: string,
): string => {
  const expiration = new Date();
  expiration.setSeconds(expiration.getSeconds() + expirationSeconds);

  const config = getOSSConfig();

  const conditions = [
    // 阿里云OSS要求的条件格式
    ['eq', '$bucket', bucket],
    ['content-length-range', 0, 1048576000], // 最大1000MB
  ];

  // 如果提供了对象名称，添加到条件中
  if (objectKey) {
    conditions.push(['eq', '$key', objectKey]);
  }

  const policyObj = {
    expiration: expiration.toISOString(),
    conditions: conditions,
  };

  try {
    // 使用CryptoJS进行Base64编码
    const policyBase64 = CryptoJS.enc.Base64.stringify(
      CryptoJS.enc.Utf8.parse(JSON.stringify(policyObj)),
    );
    return policyBase64;
  } catch (error: any) {
    console.error('[OSS Auth] Policy生成错误:', error);
    throw new Error(`生成Policy失败: ${error.message || '未知错误'}`);
  }
};

/**
 * 生成OSS签名
 */
export const generateSignature = (
  accessKeySecret: string,
  policy: string,
): string => {
  try {
    // 使用CryptoJS进行HMAC-SHA1签名
    const hmac = CryptoJS.HmacSHA1(policy, accessKeySecret);

    // 将签名转换为Base64格式
    const signature = CryptoJS.enc.Base64.stringify(hmac);

    return signature;
  } catch (error: any) {
    console.error('[OSS Auth] 签名生成错误:', error);
    throw new Error(`生成签名失败: ${error.message || '未知错误'}`);
  }
};

/**
 * 生成Authorization头
 * 用于非表单上传方式的API调用
 */
export const generateAuthorization = (
  accessKeyId: string,
  accessKeySecret: string,
  method: string,
  resource: string,
  headers: Record<string, string> = {},
): string => {
  try {
    // 组织canonicalizedOSSHeaders
    const ossHeaders: string[] = [];
    Object.keys(headers)
      .filter(key => key.toLowerCase().startsWith('x-oss-'))
      .sort()
      .forEach(key => {
        ossHeaders.push(`${key.toLowerCase()}:${headers[key]}\n`);
      });

    const date = new Date().toUTCString();
    const stringToSign = [
      method,
      '', // Content-MD5，通常为空
      '', // Content-Type，通常为空
      date,
      ...ossHeaders,
      `/${resource}`,
    ].join('\n');

    // 使用crypto-js实现签名
    const signature = CryptoJS.HmacSHA1(stringToSign, accessKeySecret);
    const base64Signature = CryptoJS.enc.Base64.stringify(signature);

    return `OSS ${accessKeyId}:${base64Signature}`;
  } catch (error: any) {
    console.error('[OSS Auth] Authorization生成错误:', error);
    throw new Error(`生成Authorization失败: ${error.message || '未知错误'}`);
  }
};
