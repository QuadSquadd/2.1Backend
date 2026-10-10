import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LiteratureResponseDto } from '../../../Literature/Models/Response/LiteratureResponseDto.js';

export class ReadingListItemResponseDto {
  @ApiProperty({ type: () => LiteratureResponseDto })
  literatureId!: LiteratureResponseDto;

  @ApiProperty()
  read!: boolean;

  @ApiPropertyOptional()
  rating?: number;
}

export class ReadingListResponseDto {
  @ApiProperty({ description: 'Reading list ID' })
  _id!: string;

  @ApiProperty()
  studentId!: string;

  @ApiProperty({ type: () => [ReadingListItemResponseDto] })
  items!: ReadingListItemResponseDto[];
}
