/**
 * @param bytes - A file size in bytes, e.g. `1536`.
 * @returns The size in Bytes, KB or MB, at most two decimals, e.g. `'1.5 KB'`.
 *
 * @example
 * formatFileSize(0);       // → '0 Bytes'
 * formatFileSize(1536);    // → '1.5 KB'
 * formatFileSize(2621440); // → '2.5 MB'
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};
