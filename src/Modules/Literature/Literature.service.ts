import {
  Injectable,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { LITERATURE_REPO } from './Repo/ILiterature.repository.js';
import type { ILiteratureRepository } from './Repo/ILiterature.repository.js';
import type { LiteratureDocument } from './Models/Literature.schema.js';

@Injectable()
export class LiteratureService {
  constructor(
    @Inject(LITERATURE_REPO)
    private readonly repo: ILiteratureRepository,
  ) {}

  async getLiterature(): Promise<LiteratureDocument[]> {
    try {
      return await this.repo.getLiterature();
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }
  }
}
