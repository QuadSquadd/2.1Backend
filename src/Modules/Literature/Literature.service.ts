import {
  Injectable,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { LITERATURE_REPO } from './Repo/ILiterature.repository.js';
import type { ILiteratureRepository } from './Repo/ILiterature.repository.js';
import type { LiteratureModel } from './Models/Literature.model.js';

@Injectable()
export class LiteratureService {
  constructor(
    @Inject(LITERATURE_REPO)
    private readonly repo: ILiteratureRepository,
  ) {}

  async getLiterature(): Promise<LiteratureModel[]> {
    try {
      return await this.repo.getLiterature();
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }
  }
}
