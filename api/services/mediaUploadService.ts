/* eslint-disable */
import { client } from '../common';
import API_URL from '../common/api-urls';
import { MediaFile } from '@/viewModels/createpost/type';
import {
  uploadFile,
  uploadMultipleFiles,
  deleteTempFiles,
} from '@/lib/aliOSS/upload';
import { batchCompressFiles } from '@/lib/compressor';

// Type definitions for file upload
export interface FileUploadResponse {
  fileName: string;
  fileUrl: string;
}

export type MediaFileType = 'images' | 'videos' | 'voices_msg';

/**
 * Helper function to convert MediaFile array to File array
 */
// const mediaFilesToFiles = (mediaFiles: MediaFile[] | undefined): File[] => {
//   if (!mediaFiles) return [];
//   const files = mediaFiles.map(file => {
//     const f = {
//       uri: file.uri,
//       type: file.mimeType,
//       name: file.name,
//     };
//     return f;
//   });
//   return files;
// };
// export const mediaFilesToFiles = (
//   mediaFiles: MediaFile[] | undefined,
// ): File[] => {
//   if (!mediaFiles) return [];
//   // eslint-disable-next-line
//   return mediaFiles.map(file => file.blob || file);
// };

/**
 * Upload files to server and get file names
 */
// const uploadFiles = async (
//   files: File[],
//   fileType: MediaFileType,
// ): Promise<string[]> => {
//   if (!files.length) return [];

//   const formData = new FormData();

//   // Append files to FormData
//   files.forEach(file => {
//     formData.append('files', file);
//   });

//   // Add file type to FormData
//   formData.append('file_type', fileType);

//   try {
//     const response = await client.post<string[]>(API_URL.FILE_UPLOAD, formData);
//     return response.data;
//   } catch (error) {
//     console.error('Error uploading files:', error);
//     throw error;
//   }
// };

//TODO: Prevent 8mb api limit, handle next stage separately file to upload
// async function uploadFilesOneByOne(
//   files: File[],
//   fileType: MediaFileType,
// ): Promise<string[]> {
//   const results: string[] = [];
//   for (const file of files) {
//     const res = await uploadFiles([file], fileType);
//     if (res && res.length > 0) {
//       results.push(res[0]);
//     }
//   }
//   return results;
// }

/**
 * Upload multiple types of media files
 */
// export const uploadMediaFiles = async ({
//   imageFiles,
//   videoFiles,
//   voiceFiles,
// }: {
//   imageFiles?: MediaFile[];
//   videoFiles?: MediaFile[];
//   voiceFiles?: MediaFile[];
// }): Promise<{
//   imageNames: string[];
//   videoNames: string[];
//   voiceNames: string[];
// }> => {
//   const imageFileArr = mediaFilesToFiles(imageFiles);
//   const videoFileArr = mediaFilesToFiles(videoFiles);
//   const voiceFileArr = mediaFilesToFiles(voiceFiles);

//   const [imageNames, videoNames, voiceNames] = await Promise.all([
//     uploadFilesOneByOne(imageFileArr, 'images'),
//     uploadFilesOneByOne(videoFileArr, 'videos'),
//     uploadFilesOneByOne(voiceFileArr, 'voices_msg'),
//   ]);

//   return {
//     imageNames,
//     videoNames,
//     voiceNames,
//   };
// };

/**
 * upload single media file to oss
 * @param mediaFile media file
 * @param userId user id
 * @returns upload result, return file name
 */
// const uploadMediaToOSS = async (
//   mediaFile: MediaFile,
//   userId: string,
// ): Promise<string> => {
//   try {
//     const mimeType = mediaFile.mimeType || 'application/octet-stream';
//     const fileName = mediaFile.name || `file_${Date.now()}`;

//     // determine file type
//     let fileType: string = 'files';
//     if (mimeType.startsWith('image/')) {
//       fileType = 'images';
//     } else if (mimeType.startsWith('video/')) {
//       fileType = 'videos';
//     } else if (mimeType.startsWith('audio/')) {
//       fileType = 'voices_msg';
//     }

//     // custom oss path
//     const customKey = `${userId}/posts/${fileType}/${Date.now()}${fileName}`;

//     // call oss to upload
//     const result = await uploadFile({
//       file: {
//         uri: mediaFile.uri,
//         type: mimeType,
//         name: fileName,
//       },
//       key: customKey,
//       mimeType: mimeType,
//     });

//     // return file name or path
//     return result.key;
//   } catch (error) {
//     console.error('Error uploading to OSS:', error);
//     throw error;
//   }
// };

/**
 * use oss to upload multiple media files (optimized version: upload after compression)
 * @param param0 object contains image, video and voice files
 * @param userId user id
 * @returns upload result, same as uploadMediaFiles
 */
export const uploadMediaFilesToOSS = async (
  {
    imageFiles,
    videoFiles,
    voiceFiles,
  }: {
    imageFiles?: MediaFile[];
    videoFiles?: MediaFile[];
    voiceFiles?: MediaFile[];
  },
  userId: string,
): Promise<{
  imageNames: string[];
  videoNames: string[];
  voiceNames: string[];
  tempFiles: string[];
}> => {
  // 1. Compress files
  const compressBatch = async (
    files: MediaFile[] | undefined,
    compressType: 'image' | 'video' | 'audio',
  ): Promise<MediaFile[]> => {
    if (!files || files.length === 0) return [];
    return batchCompressFiles(files, compressType);
  };

  const [compressedImages, compressedVideos, compressedVoices] =
    await Promise.all([
      compressBatch(imageFiles, 'image'),
      compressBatch(videoFiles, 'video'),
      compressBatch(voiceFiles, 'audio'),
    ]);

  // 2. Make upload params
  const makeUploadParams = (files: MediaFile[] | undefined, ossPath: string) =>
    (files || []).map(file => ({
      file: {
        uri: file.uri,
        type: file.mimeType || 'application/octet-stream',
        name: file.name || `file_${Date.now()}`,
      },
      key: `${userId}/posts/${ossPath}/${Date.now()}${file.name || ''}`,
      mimeType: file.mimeType || 'application/octet-stream',
    }));

  const imageParams = makeUploadParams(compressedImages, 'images');
  const videoParams = makeUploadParams(compressedVideos, 'videos');
  const voiceParams = makeUploadParams(compressedVoices, 'voices_msg');

  // 3. Upload files
  const [imageRes, videoRes, voiceRes] = await Promise.all([
    uploadMultipleFiles(imageParams),
    uploadMultipleFiles(videoParams),
    uploadMultipleFiles(voiceParams),
  ]);

  // 4. Summarize results
  return {
    imageNames: imageRes.results.filter(r => r.success).map(r => r.key),
    videoNames: videoRes.results.filter(r => r.success).map(r => r.key),
    voiceNames: voiceRes.results.filter(r => r.success).map(r => r.key),
    tempFiles: [
      ...imageRes.tempFiles,
      ...videoRes.tempFiles,
      ...voiceRes.tempFiles,
    ],
  };
};
