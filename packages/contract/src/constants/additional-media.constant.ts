export const ADDITIONAL_IMAGE_COUNT_MAX = 5;

// Matches the hosts that VideoSection embeds in apps/web.
// A host added here must also be handled by parseEmbeddedUrl in video-section.tsx,
// or the landing page shows no video.
export const VIDEO_HOSTNAME_REGEX = /^(www\.)?(youtube\.com|youtu\.be|vimeo\.com)$/;
