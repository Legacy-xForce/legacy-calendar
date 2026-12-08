import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIBAN, IsString, Length, Matches, ValidateIf } from 'class-validator';
import { normalizePaymentUsername } from '../payment-username.util.js';

const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

// Empty string is accepted as an explicit "clear this field" signal from the
// profile form, so validation is skipped for it rather than rejected.
export class UpdatePaymentInfoDto {
    @ApiProperty({
        type: String,
        example: 'johndoe',
        description: 'PayPal.Me username for receiving payments (empty string clears it)',
        required: false
    })
    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? normalizePaymentUsername(value, 'paypal') : value
    )
    @ValidateIf((_, value) => value !== undefined && value !== '')
    @IsString()
    @Length(1, 50)
    @Matches(USERNAME_PATTERN, {
        message: 'PayPal username may only contain letters, numbers, dots, underscores and hyphens'
    })
    paypalUsername?: string;

    @ApiProperty({
        type: String,
        example: 'IT60X0542811101000000123456',
        description: 'IBAN for bank transfers (empty string clears it)',
        required: false
    })
    @ValidateIf((_, value) => value !== undefined && value !== '')
    @IsIBAN(undefined, { message: 'IBAN is not valid' })
    ibanNumber?: string;

    @ApiProperty({
        type: String,
        example: 'John Doe',
        description: 'Account holder name for bank transfers (empty string clears it)',
        required: false
    })
    @ValidateIf((_, value) => value !== undefined && value !== '')
    @IsString()
    @Length(1, 100)
    ibanAccountHolder?: string;

    @ApiProperty({
        type: String,
        example: 'johndoe',
        description: 'Revolut.Me username for receiving payments (empty string clears it)',
        required: false
    })
    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? normalizePaymentUsername(value, 'revolut') : value
    )
    @ValidateIf((_, value) => value !== undefined && value !== '')
    @IsString()
    @Length(1, 50)
    @Matches(USERNAME_PATTERN, {
        message: 'Revolut username may only contain letters, numbers, dots, underscores and hyphens'
    })
    revolutUsername?: string;
}
