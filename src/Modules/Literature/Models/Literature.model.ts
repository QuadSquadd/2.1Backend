export interface LiteratureModel {
  _id: string;
  title: string;
  author: string;
  type: string;
  description: string;
  level: string;
  themes?: string[];
  genre?: string[];
  length?: number;
  url?: string;
}
