import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LiteratureResponseDto {
  @ApiProperty({ description: 'Literature ID' })
  _id!: string;

  @ApiPropertyOptional({ description: 'Code used by the recommender' })
  cataloguscode?: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  author!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  level!: string;

  @ApiPropertyOptional({ type: [String] })
  themes?: string[];

  @ApiPropertyOptional({ type: [String] })
  genre?: string[];

  @ApiPropertyOptional()
  length?: number;

  @ApiPropertyOptional()
  url?: string;
}
