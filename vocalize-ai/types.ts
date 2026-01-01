
export type VoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface SpeakerConfig {
  id: string;
  name: string;
  voice: VoiceName;
}

export interface AudioSnippet {
  id: string;
  timestamp: number;
  text: string;
  audioUrl: string;
  isMultiSpeaker: boolean;
}

export interface GeneratedAudio {
  blob: Blob;
  url: string;
  buffer: AudioBuffer;
}
