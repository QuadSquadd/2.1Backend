import {
  ConflictException,
  Injectable,
  Inject,
  InternalServerErrorException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { AUTH_REPO } from './Repo/IAuth.repository.js';
import type {
  IAuthRepository,
  CreateUserResult,
  LoginResult,
} from './Repo/IAuth.repository.js';
import { UserDto } from './Models/DTO/UserDto.js';
import bcrypt from 'bcrypt';
import { AuthResponse } from './Models/Response/AuthResponse.js';
import { JwtService } from '@nestjs/jwt';
import { LoginResponse } from './Models/Response/LoginResponse.js';
import { LoginDto } from './Models/DTO/LoginDto.js';
import { RegisterResponse } from './Models/Response/RegisterResponse.js';
import { READINGLIST_REPO } from '../ReadingList/Repo/IReadingList.repository.js';
import type { IReadingListRepository } from '../ReadingList/Repo/IReadingList.repository.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPO)
    private readonly repo: IAuthRepository,
    @Inject(READINGLIST_REPO)
    private readonly readingListRepo: IReadingListRepository,
    private readonly jwtService: JwtService,
  ) {}

  private readonly logger = new Logger(AuthService.name);

  async login(dto: LoginDto): Promise<AuthResponse> {
    let result: LoginResult;

    try {
      result = await this.repo.login(dto.username);
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }

    if (result.status === 'user-not-found') {
      throw new UnauthorizedException('Ongeldige gebruikersnaam of wachtwoord');
    }

    const response: LoginResponse = result.user;
    const isValid = await bcrypt.compare(dto.password, response.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Ongeldige gebruikersnaam of wachtwoord');
    }

    const payload = {
      sub: response.id,
      username: response.username,
      role: response.role,
      studentId: response.studentId ?? null,
      teacherId: response.teacherId ?? null,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      refresh_token: '',
    };
  }

  async createUser(dto: UserDto): Promise<AuthResponse> {
    dto.password = await bcrypt.hash(dto.password, 12);

    let result: CreateUserResult;

    try {
      result = await this.repo.createUser(dto);
    } catch {
      throw new InternalServerErrorException(
        'Er is een onverwachte fout opgetreden',
      );
    }

    if (result.status === 'username-taken') {
      throw new ConflictException('Gebruikersnaam al in gebruik');
    }

    const response: RegisterResponse = result.user;

    try {
      if (!response.studentId) {
        throw new InternalServerErrorException('Fout bij gebruiker aanmaken');
      }

      await this.readingListRepo.createReadingList(response.studentId);
    } catch (error: unknown) {
      this.logger.error('Creating reading list failed', error);

      await this.repo.deleteUser(response.id);
      throw new InternalServerErrorException('Fout bij leeslijst aanmaken');
    }

    const payload = {
      sub: response.id,
      username: response.username,
      role: response.role,
      studentId: response.studentId ?? null,
      teacherId: response.teacherId ?? null,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      refresh_token: '',
    };
  }
}
