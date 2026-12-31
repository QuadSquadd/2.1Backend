import { ApiProperty } from '@nestjs/swagger';
import { LiteratureResponseDto } from '../../../Literature/Models/Response/LiteratureResponseDto.js';

export class AdviceItemDto {
  @ApiProperty({ type: () => LiteratureResponseDto })
  literature!: LiteratureResponseDto;

  @ApiProperty({ description: 'Why this literature is recommended' })
  reason!: string;
}

export class AdviceResponseDto {
  @ApiProperty({ type: () => [AdviceItemDto] })
  items!: AdviceItemDto[];
}
