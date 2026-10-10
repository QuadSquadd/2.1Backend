import type { LiteratureModel } from '../../Literature/Models/Literature.model.js';

export interface ReadingListItemModel {
  literatureId: LiteratureModel;
  read: boolean;
  rating?: number;
}

export interface ReadingListModel {
  _id: string;
  studentId: string;
  items: ReadingListItemModel[];
}
