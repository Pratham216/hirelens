export interface CreatePosthogOptionsInput {
  apiHost: string;

  sessionSampleRate: number;
}

export function createPosthogOptions({
  apiHost,
  sessionSampleRate,
}: CreatePosthogOptionsInput) {
  return {
    api_host: apiHost,
    capture_pageview: false,
    autocapture: true,
    capture_exceptions: true,
    session_recording: {
      maskAllInputs: true,
      maskInputOptions: {
        password: true,
      },
      sampleRate: sessionSampleRate,
    },
  };
}

export type PosthogOptions = ReturnType<typeof createPosthogOptions>;

export type PageviewCapture = (
  event: "$pageview",
  props: Record<string, string>
) => void;
