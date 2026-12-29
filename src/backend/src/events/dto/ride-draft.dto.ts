import { ApiProperty } from '@nestjs/swagger';

class RideDraftParticipantDto {
    @ApiProperty({ type: Number })
    id!: number;

    @ApiProperty({ type: String, nullable: true })
    authId!: string | null;

    @ApiProperty({ type: String })
    name!: string;

    @ApiProperty({ enum: ['driver', 'passenger'] })
    role!: 'driver' | 'passenger';

    @ApiProperty({ type: Number })
    passengerSeats!: number;

    @ApiProperty({ type: Number, nullable: true })
    driverId!: number | null;
}

class RideDraftPointDto {
    @ApiProperty({ type: Number })
    latitude!: number;

    @ApiProperty({ type: Number })
    longitude!: number;
}

export class RideDraftDto {
    @ApiProperty({ type: String })
    title!: string;

    @ApiProperty({ type: String, nullable: true })
    address!: string | null;

    @ApiProperty({ type: RideDraftPointDto, nullable: true })
    point!: RideDraftPointDto | null;

    @ApiProperty({ type: [RideDraftParticipantDto] })
    participants!: RideDraftParticipantDto[];
}
