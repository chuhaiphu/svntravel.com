export abstract class StorageService {
  abstract put(key: string, body: Buffer, contentType: string): Promise<void>;
  abstract delete(key: string): Promise<void>;
  abstract getPublicUrl(key: string): string;
  abstract getKeyFromPublicUrl(publicUrl: string): string | null;
}
