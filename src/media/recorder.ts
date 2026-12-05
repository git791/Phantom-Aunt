export const MAX_RECORDING_SECONDS = 10;
export const MAX_AUDIO_BYTES = 1_048_576;

export type AudioCaptureResult =
  | { ok: true; base64: string; mimeType: string }
  | { ok: false; reason: 'unsupported' | 'denied' | 'too_large' | 'empty' | 'cancelled' };

export interface RecordingHandle {
  stop: () => void;
  cancel: () => void;
  result: Promise<AudioCaptureResult>;
}

export const isRecordingSupported = (): boolean =>
  typeof navigator !== 'undefined' &&
  typeof navigator.mediaDevices !== 'undefined' &&
  typeof navigator.mediaDevices.getUserMedia === 'function' &&
  typeof MediaRecorder !== 'undefined';

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = dataUrl.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Invalid data URL'));
        return;
      }
      resolve(dataUrl.slice(commaIndex + 1));
    };
    reader.onerror = () => {
      reject(new Error('Failed to read audio blob'));
    };
    reader.readAsDataURL(blob);
  });

const stopTracks = (stream: MediaStream | null): void => {
  if (!stream) {
    return;
  }
  for (const track of stream.getTracks()) {
    track.stop();
  }
};

export const startRecording = (onTick: (secondsLeft: number) => void): RecordingHandle => {
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let cancelled = false;
  let stopped = false;

  const stop = (): void => {
    if (stopped) {
      return;
    }
    stopped = true;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  const cancel = (): void => {
    cancelled = true;
    stop();
    stopTracks(stream);
  };

  const result = (async (): Promise<AudioCaptureResult> => {
    if (!isRecordingSupported()) {
      return { ok: false, reason: 'unsupported' };
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return { ok: false, reason: 'denied' };
    }

    const isCancelled = (): boolean => cancelled;

    if (isCancelled()) {
      stopTracks(stream);
      return { ok: false, reason: 'cancelled' };
    }

    return new Promise<AudioCaptureResult>((resolve) => {
      if (!stream) {
        resolve({ ok: false, reason: 'denied' });
        return;
      }

      const chunks: BlobPart[] = [];
      let secondsLeft = MAX_RECORDING_SECONDS;
      onTick(secondsLeft);

      const intervalId = window.setInterval(() => {
        secondsLeft -= 1;
        onTick(Math.max(0, secondsLeft));
        if (secondsLeft <= 0) {
          stop();
        }
      }, 1000);

      const timeoutId = window.setTimeout(() => {
        stop();
      }, MAX_RECORDING_SECONDS * 1000);

      const cleanupTimers = (): void => {
        window.clearInterval(intervalId);
        window.clearTimeout(timeoutId);
      };

      try {
        recorder = new MediaRecorder(stream);
      } catch {
        cleanupTimers();
        stopTracks(stream);
        resolve({ ok: false, reason: 'unsupported' });
        return;
      }

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = () => {
        cleanupTimers();
        stopTracks(stream);
        resolve({ ok: false, reason: 'empty' });
      };

      recorder.onstop = () => {
        cleanupTimers();
        stopTracks(stream);
        if (cancelled) {
          resolve({ ok: false, reason: 'cancelled' });
          return;
        }
        const rawMime = recorder?.mimeType || 'audio/webm';
        const mimeType = rawMime.split(';')[0] ?? 'audio/webm';
        const blob = new Blob(chunks, { type: mimeType });
        if (blob.size === 0) {
          resolve({ ok: false, reason: 'empty' });
          return;
        }
        if (blob.size > MAX_AUDIO_BYTES) {
          resolve({ ok: false, reason: 'too_large' });
          return;
        }
        void blobToBase64(blob)
          .then((base64) => {
            resolve({ ok: true, base64, mimeType });
          })
          .catch(() => {
            resolve({ ok: false, reason: 'empty' });
          });
      };

      recorder.start();
    });
  })();

  return { stop, cancel, result };
};
