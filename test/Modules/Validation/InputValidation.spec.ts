import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { LoginDto } from '../../../src/Modules/Auth/Models/DTO/LoginDto.js';
import { UserDto } from '../../../src/Modules/Auth/Models/DTO/UserDto.js';
import { CreateTeacherDto } from '../../../src/Modules/Teacher/Models/DTO/CreateTeacherDto.js';
import { AddRatingDto } from '../../../src/Modules/ReadingList/Models/DTO/AddRatingDto.js';
import { ChangeLiteratureDto } from '../../../src/Modules/ReadingList/Models/DTO/ChangeLiteratureDto.js';
import { UpsertReadingProfileDto } from '../../../src/Modules/ReadingProfile/Models/DTO/UpsertReadingProfileDto.js';

// Zelfde instellingen als in main.ts
const pipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
});

const validate = (metatype: new () => object, body: unknown) =>
  pipe.transform(body, { type: 'body', metatype });

const validObjectId = '66f2a8c7e4b91d3a12ab45cd';

const validProfile = {
  readingLevel: '2F',
  genres: ['Fantasy'],
  themes: ['vriendschap'],
  desiredLength: 'short',
  readingGoal: 'Meer lezen',
  answers: { leeservaring: 'a', waargebeurdOfFictie: 'b', tekstOfAfbeeldingen: 'c' },
};

describe('SR-04 invoervalidatie op de server', () => {
  describe('LoginDto', () => {
    it('accepteert geldige invoer', async () => {
      await expect(
        validate(LoginDto, { username: 'alice', password: 'geheim123' }),
      ).resolves.toBeDefined();
    });

    it.each([
      ['datatype: object in plaats van tekst', { username: { $ne: null }, password: 'x' }],
      ['datatype: getal als wachtwoord', { username: 'alice', password: 12345 }],
      ['leeg gebruikersnaam', { username: '', password: 'x' }],
      ['te lang gebruikersnaam', { username: 'a'.repeat(51), password: 'x' }],
      ['te lang wachtwoord', { username: 'alice', password: 'a'.repeat(73) }],
      ['onbekend extra veld', { username: 'alice', password: 'x', role: 'ADMIN' }],
      ['ontbrekend veld', { username: 'alice' }],
    ])('wijst af: %s', async (_naam, body) => {
      await expect(validate(LoginDto, body)).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('UserDto en CreateTeacherDto', () => {
    const valid = { username: 'tc07.student', password: 'Tc07TestPass!', name: 'Anna' };

    it.each([UserDto, CreateTeacherDto])('accepteert geldige invoer (%o)', async (dto) => {
      await expect(validate(dto, valid)).resolves.toBeDefined();
    });

    it.each([
      ['te korte gebruikersnaam', { ...valid, username: 'ab' }],
      ['ongeldige tekens in gebruikersnaam', { ...valid, username: "bob'; DROP TABLE users;--" }],
      ['te kort wachtwoord', { ...valid, password: 'kort' }],
      ['te lange naam', { ...valid, name: 'a'.repeat(101) }],
      ['lege naam', { ...valid, name: '' }],
      ['onbekend extra veld', { ...valid, role: 'ADMIN' }],
    ])('wijst af: %s', async (_naam, body) => {
      await expect(validate(UserDto, body)).rejects.toBeInstanceOf(BadRequestException);
      await expect(validate(CreateTeacherDto, body)).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('ChangeLiteratureDto en AddRatingDto', () => {
    it('accepteert een geldig ObjectId', async () => {
      await expect(
        validate(ChangeLiteratureDto, { literatureId: validObjectId }),
      ).resolves.toBeDefined();
      await expect(
        validate(AddRatingDto, { literatureId: validObjectId, rating: 4, read: true }),
      ).resolves.toBeDefined();
    });

    it.each([
      ['query-operator als id', { literatureId: { $ne: null } }],
      ['12 willekeurige tekens', { literatureId: 'aaaaaaaaaaaa' }],
      ['te kort id', { literatureId: '123' }],
    ])('ChangeLiteratureDto wijst af: %s', async (_naam, body) => {
      await expect(validate(ChangeLiteratureDto, body)).rejects.toBeInstanceOf(BadRequestException);
    });

    it.each([
      ['rating 0', { literatureId: validObjectId, rating: 0, read: true }],
      ['rating 6', { literatureId: validObjectId, rating: 6, read: true }],
      ['rating met decimalen', { literatureId: validObjectId, rating: 3.5, read: true }],
      ['rating als tekst', { literatureId: validObjectId, rating: '4', read: true }],
      ['read als tekst', { literatureId: validObjectId, rating: 4, read: 'ja' }],
    ])('AddRatingDto wijst af: %s', async (_naam, body) => {
      await expect(validate(AddRatingDto, body)).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('UpsertReadingProfileDto', () => {
    it('accepteert een geldig profiel', async () => {
      await expect(validate(UpsertReadingProfileDto, validProfile)).resolves.toBeDefined();
    });

    it.each([
      ['onbekende lengte', { ...validProfile, desiredLength: 'enorm' }],
      ['genres geen lijst', { ...validProfile, genres: 'Fantasy' }],
      ['lege genreslijst', { ...validProfile, genres: [] }],
      ['te veel themas', { ...validProfile, themes: Array.from({ length: 21 }, () => 'x') }],
      ['te lang leesdoel', { ...validProfile, readingGoal: 'a'.repeat(201) }],
      ['answers geen object', { ...validProfile, answers: 'tekst' }],
      ['studentId meesturen (mass assignment)', { ...validProfile, studentId: 'andere-student' }],
    ])('wijst af: %s', async (_naam, body) => {
      await expect(validate(UpsertReadingProfileDto, body)).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});