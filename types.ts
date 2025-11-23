export interface Scenario {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  slides: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  color: string;
  promptContext: string;
}

export enum AppState {
  HOME = 'HOME',
  CLASSROOM = 'CLASSROOM',
  SUMMARY = 'SUMMARY',
  ADMIN = 'ADMIN'
}

export interface AudioVisualizerProps {
  isPlaying: boolean;
  volume: number;
}