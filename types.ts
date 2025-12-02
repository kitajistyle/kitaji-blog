export interface SocialLink {
  name: string;
  url: string;
  icon: string; // Emoji or simple text representation
  color: string;
}

export interface BookConfig {
  width: number;
  height: number;
  depth: number;
  coverColor: string;
  pageColor: string;
}