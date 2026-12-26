import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  DESIRED_LENGTHS,
  type DesiredLength,
} from '../ReadingProfile.model.js';

export class UpsertReadingProfileDto {
  @ApiProperty({
    type: String,
    required: true,
    maxLength: 50,
    description: "The student's reading level.",
    example: 'F1',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  readingLevel!: string;

  @ApiProperty({
    type: [String],
    required: true,
    description: 'Preferred literature genres.',
    example: ['Fantasy', 'Mystery'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(50, { each: true })
  genres!: string[];

  @ApiProperty({
    type: [String],
    required: true,
    description: 'Preferred themes in literature.',
    example: ['Friendship', 'Adventure'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(50, { each: true })
  themes!: string[];

  @ApiProperty({
    enum: DESIRED_LENGTHS,
    required: true,
    description: 'Preferred length of literature.',
    example: 'short',
  })
  @IsIn(DESIRED_LENGTHS)
  desiredLength!: DesiredLength;

  @ApiProperty({
    type: String,
    required: true,
    maxLength: 200,
    description: "The student's reading goal.",
    example: 'Read more fiction',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  readingGoal!: string;

  @ApiProperty({
    type: Object,
    required: true,
    description: 'Answers keyed by question ID.',
    additionalProperties: { type: 'string' },
    example: {
      FictieWaargebeurd: 'Fictie',
      questionId2: 'Answer 2',
      questionId3: 'Answer 3',
    },
  })
  @IsObject()
  answers!: Record<string, string>;
}