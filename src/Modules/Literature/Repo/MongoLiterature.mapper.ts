import type { LiteratureModel } from '../Models/Literature.model.js';
import type { LiteratureDocument } from '../Models/Literature.schema.js';

export function toLiteratureModel(
  literature: LiteratureDocument,
): LiteratureModel {
  return {
    _id: literature._id.toString(),
    cataloguscode: literature.cataloguscode,
    title: literature.title,
    author: literature.author,
    type: literature.type,
    description: literature.description,
    level: literature.level,
    themes: literature.themes,
    genre: literature.genre,
    length: literature.length,
    url: literature.url,
  };
}
