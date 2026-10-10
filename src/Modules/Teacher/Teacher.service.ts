import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { TEACHER_REPO } from './Repo/ITeacher.repository.js';
import type {
  CreateTeacherResult,
  ITeacherRepository,
} from './Repo/ITeacher.repository.js';
import type { TeacherModel } from './Models/Teacher.model.js';
import type { CreateTeacherDto } from './Models/DTO/CreateTeacherDto.js';

@Injectable()
export class TeacherService {
  constructor(
    @Inject(TEACHER_REPO)
    private readonly repo: ITeacherRepository,
  ) {}

  async getTeachers(): Promise<TeacherModel[]> {
    return await this.repo.getTeachers();
  }

  async getTeacherForStudent(studentId: string): Promise<TeacherModel> {
    let teacher: TeacherModel | null;

    try {
      teacher = await this.repo.getTeacherForStudent(studentId);
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }
    if (!teacher) {
      throw new NotFoundException('Student heeft nog geen leraar gekoppeld');
    }
    return teacher;
  }

  async createTeacher(dto: CreateTeacherDto): Promise<TeacherModel> {
    const teacher = {
      username: dto.username,
      passwordHash: await bcrypt.hash(dto.password, 12),
      name: dto.name,
    };

    let result: CreateTeacherResult;
    try {
      result = await this.repo.createTeacher(teacher);
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }

    if (result.status === 'username-taken') {
      throw new ConflictException('Username is al in gebruik');
    }

    return result.teacher;
  }
}
