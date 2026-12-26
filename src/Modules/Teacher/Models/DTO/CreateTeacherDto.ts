import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateTeacherDto {
  @ApiProperty({
    type: String,
    required: true,
    minLength: 3,
    maxLength: 50,
    description: 'Username for the teacher account.',
    example: 'teacher1',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[A-Za-z0-9._@-]+$/, {
    message:
      'username mag alleen letters, cijfers en de tekens . _ @ - bevatten',
  })
  username!: string;

  @ApiProperty({
    type: String,
    required: true,
    minLength: 8,
    maxLength: 72,
    format: 'password',
    writeOnly: true,
    description: 'Initial password for the teacher account.',
    example: 'example-password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @ApiProperty({
    type: String,
    required: true,
    maxLength: 100,
    description: 'Display name for the teacher.',
    example: 'John Teacher',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
}