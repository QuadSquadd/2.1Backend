import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    type: String,
    required: true,
    maxLength: 50,
    description: 'Username for the account.',
    example: 'alice2252',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  username!: string;

  @ApiProperty({
    type: String,
    required: true,
    maxLength: 72,
    format: 'password',
    writeOnly: true,
    description: 'Password for the account.',
    example: 'example-password',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  password!: string;
}