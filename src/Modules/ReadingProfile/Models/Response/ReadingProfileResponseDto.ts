import { ApiProperty } from '@nestjs/swagger';
import {
  DESIRED_LENGTHS,
  type DesiredLength,
} from '../ReadingProfile.model.js';

export class ReadingProfileResponseDto {
  @ApiProperty({ description: 'Reading profile ID' })
  _id!: string;

  @ApiProperty()
  studentId!: string;

  @ApiProperty()
  readingLevel!: string;

  @ApiProperty({ type: [String] })
  genres!: string[];

  @ApiProperty({ type: [String] })
  themes!: string[];

  @ApiProperty({ enum: DESIRED_LENGTHS })
  desiredLength!: DesiredLength;

  @ApiProperty()
  readingGoal!: string;

  @ApiProperty({ type: 'object', additionalProperties: { type: 'string' } })
  answers!: Record<string, string>;
}
