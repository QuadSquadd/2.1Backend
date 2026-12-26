import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class AddRatingDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'MongoDB ObjectId of a literature item in the reading list.',
    pattern: '^[0-9a-fA-F]{24}$',
    example: '66f2a8c7e4b91d3a12ab45cd',
  })
  @IsString()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'literatureId moet een geldig ObjectId van 24 hex-tekens zijn',
  })
  literatureId!: string;

  @ApiProperty({
    type: Number,
    required: false,
    minimum: 1,
    maximum: 5,
    description:
      'Integer rating from 1 to 5. Omit to keep the current rating; it is cleared when read is false.',
    example: 4,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiProperty({
    type: Boolean,
    required: true,
    description: 'Whether the student has read the literature item.',
    example: true,
  })
  @IsBoolean()
  read!: boolean;
}