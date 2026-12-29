export interface LiteratureModel {
  _id: string;
  cataloguscode?: string;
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
