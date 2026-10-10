import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Literature,
  LiteratureDocument,
} from '../../Literature/Models/Literature.schema.js';
import {
  ReadingList,
  ReadingListDocument,
  ReadingListItem,
} from '../Models/ReadingList.schema.js';
import type { ReadingListModel } from '../Models/ReadingList.model.js';
import { toLiteratureModel } from '../../Literature/Repo/MongoLiterature.mapper.js';
import type {
  AddRatingResult,
  AddLiteratureResult,
  IReadingListRepository,
  RemoveLiteratureResult,
} from './IReadingList.repository.js';

type PopulatedReadingListItem = Omit<ReadingListItem, 'literatureId'> & {
  literatureId: LiteratureDocument;
};

type PopulatedReadingList = Omit<ReadingListDocument, 'items'> & {
  items: PopulatedReadingListItem[];
};

@Injectable()
export class MongoReadingListRepository implements IReadingListRepository {
  constructor(
    @InjectModel(ReadingList.name)
    private readonly readingListModel: Model<ReadingListDocument>,
    @InjectModel(Literature.name)
    private readonly literatureModel: Model<LiteratureDocument>,
  ) {}

  async getReadingList(studentId: string): Promise<ReadingListModel | null> {
    const readingList = await this.readingListModel
      .findOne({ studentId })
      .populate<{ items: PopulatedReadingListItem[] }>('items.literatureId')
      .exec();
    return readingList ? this.toModel(readingList) : null;
  }

  async createReadingList(studentId: string): Promise<void> {
    await this.readingListModel.create({
      studentId,
      items: [],
    });
  }

  async addLiterature(
    studentId: string,
    literatureId: string,
  ): Promise<AddLiteratureResult> {
    if (!Types.ObjectId.isValid(literatureId)) {
      return { status: 'invalid-literature-id' };
    }

    const literatureObjectId = new Types.ObjectId(literatureId);
    const literature = await this.literatureModel.exists({
      _id: literatureObjectId,
    });

    if (!literature) {
      return { status: 'literature-not-found' };
    }

    const readingList = await this.readingListModel
      .findOneAndUpdate(
        {
          studentId,
          'items.literatureId': { $ne: literatureObjectId },
        },
        {
          $push: {
            items: {
              literatureId: literatureObjectId,
              read: false,
            },
          },
        },
        { returnDocument: 'after', runValidators: true },
      )
      .populate<{ items: PopulatedReadingListItem[] }>('items.literatureId')
      .exec();

    if (readingList) {
      return { status: 'added', readingList: this.toModel(readingList) };
    }

    const existingReadingList = await this.readingListModel
      .findOne({ studentId })
      .select({ _id: 1 })
      .lean()
      .exec();

    if (!existingReadingList) {
      return { status: 'reading-list-not-found' };
    }

    return { status: 'already-added' };
  }

  async removeLiterature(
    studentId: string,
    literatureId: string,
  ): Promise<RemoveLiteratureResult> {
    if (!Types.ObjectId.isValid(literatureId)) {
      return { status: 'invalid-literature-id' };
    }

    const literatureObjectId = new Types.ObjectId(literatureId);
    const readingList = await this.readingListModel
      .findOneAndUpdate(
        {
          studentId,
          'items.literatureId': literatureObjectId,
        },
        {
          $pull: {
            items: { literatureId: literatureObjectId },
          },
        },
        { returnDocument: 'after', runValidators: true },
      )
      .populate<{ items: PopulatedReadingListItem[] }>('items.literatureId')
      .exec();

    if (readingList) {
      return { status: 'removed', readingList: this.toModel(readingList) };
    }

    const existingReadingList = await this.readingListModel
      .findOne({ studentId })
      .select({ _id: 1 })
      .lean()
      .exec();

    if (!existingReadingList) {
      return { status: 'reading-list-not-found' };
    }

    return { status: 'literature-not-in-list' };
  }

  async addRating(
    studentId: string,
    literatureId: string,
    rating: number | undefined,
    read: boolean,
  ): Promise<AddRatingResult> {
    if (!Types.ObjectId.isValid(literatureId)) {
      return { status: 'invalid-literature-id' };
    }

    const literatureObjectId = new Types.ObjectId(literatureId);
    const update: Record<string, Record<string, unknown>> = {
      $set: { 'items.$.read': read },
    };

    if (!read) {
      update.$unset = { 'items.$.rating': '' };
    } else if (rating !== undefined) {
      update.$set['items.$.rating'] = rating;
    }

    const readingList = await this.readingListModel
      .findOneAndUpdate(
        {
          studentId,
          'items.literatureId': literatureObjectId,
        },
        update,
        { returnDocument: 'after', runValidators: true },
      )
      .populate<{ items: PopulatedReadingListItem[] }>('items.literatureId')
      .exec();

    if (readingList) {
      return { status: 'rated', readingList: this.toModel(readingList) };
    }

    const existingReadingList = await this.readingListModel
      .findOne({ studentId })
      .select({ _id: 1 })
      .lean()
      .exec();

    if (!existingReadingList) {
      return { status: 'reading-list-not-found' };
    }

    return { status: 'literature-not-in-list' };
  }

  private toModel(readingList: PopulatedReadingList): ReadingListModel {
    return {
      _id: readingList._id.toString(),
      studentId: readingList.studentId,
      items: readingList.items.map((item) => ({
        literatureId: toLiteratureModel(item.literatureId),
        read: item.read,
        rating: item.rating,
      })),
    };
  }
}
