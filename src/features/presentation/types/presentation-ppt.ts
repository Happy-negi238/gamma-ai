export interface SlideData {
  title: string;
  content: string;
  imageUrl?: string | null;
}

export interface PresentationData {
  title: string;
  slides: SlideData[];
}
