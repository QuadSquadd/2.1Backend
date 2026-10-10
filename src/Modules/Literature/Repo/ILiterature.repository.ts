import type { LiteratureModel } from '../Models/Literature.model.js';

export const LITERATURE_REPO = Symbol('BOEK_REPOSITORY');

export interface ILiteratureRepository {
  getLiterature(): Promise<LiteratureModel[]>;
}
