import {
  Injectable,
  Inject,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { STUDENT_REPO } from './Repo/IStudent.repository.js';
import type {
  IStudentRepository,
  SetTeacherResult,
} from './Repo/IStudent.repository.js';
import { SetTeacherDto } from './Model/DTO/SetTeacherDto.js';
import type { StudentModel } from './Model/Student.model.js';
import type { SetTeacherResponse } from './Model/Response/SetTeacherResponse.js';

@Injectable()
export class StudentService {
  constructor(
    @Inject(STUDENT_REPO)
    private readonly repo: IStudentRepository,
  ) {}

  async setTeacher(dto: SetTeacherDto): Promise<SetTeacherResponse> {
    let result: SetTeacherResult;
    try {
      result = await this.repo.setTeacher({
        userId: dto.userId,
        teacherId: dto.teacherId,
      });
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }

    switch (result.status) {
      case 'assigned':
        return { studentId: result.studentId };
      case 'student-not-found':
        throw new NotFoundException('Student niet gevonden');
      case 'teacher-not-found':
        throw new NotFoundException('Leraar niet gevonden');
    }
  }

  async getMyStudents(teacherId: string): Promise<StudentModel[]> {
    return this.repo.getMyStudents(teacherId);
  }

  async getAllStudents(): Promise<StudentModel[]> {
    return this.repo.getAllStudents();
  }
}
