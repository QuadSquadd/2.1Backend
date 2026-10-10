import { Injectable } from '@nestjs/common';
import type { ILiteratureRepository } from './ILiterature.repository.js';
import { InjectModel } from '@nestjs/mongoose';
import { Literature, LiteratureDocument } from '../Models/Literature.schema.js';
import { Model } from 'mongoose';
import type { LiteratureModel } from '../Models/Literature.model.js';
import { toLiteratureModel } from './MongoLiterature.mapper.js';

@Injectable()
export class MongoLiteratureRepository implements ILiteratureRepository {
  constructor(
    @InjectModel(Literature.name)
    private readonly literatureModel: Model<LiteratureDocument>,
  ) {}

  async getLiterature(): Promise<LiteratureModel[]> {
    const literature = await this.literatureModel.find().exec();
    return literature.map(toLiteratureModel);
  }
}
