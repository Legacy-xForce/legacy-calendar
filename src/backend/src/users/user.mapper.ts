import { UserDto } from './dto/user.dto.js';
import { buildProfilePictureUrl } from './profile-picture.util.js';

export type MappableUser = {
    id: number;
    username: string;
    isAdmin: boolean;
    authId: string | null;
    paypalUsername?: string | null;
    ibanNumber?: string | null;
    ibanAccountHolder?: string | null;
    revolutUsername?: string | null;
};

/** Public shape of a registered user. */
export function mapUserToDto(user: MappableUser, options: { includePaymentInfo?: boolean } = {}): UserDto {
    const dto: UserDto = {
        id: user.id,
        username: user.username,
        isAdmin: user.isAdmin,
        profilePictureUrl: buildProfilePictureUrl(user.authId),
        isGuest: false
    };

    if (options.includePaymentInfo) {
        dto.paypalUsername = user.paypalUsername;
        dto.ibanNumber = user.ibanNumber;
        dto.ibanAccountHolder = user.ibanAccountHolder;
        dto.revolutUsername = user.revolutUsername;
    }

    return dto;
}

/** Public shape of a magic-link guest identified by a negative namespaced id. */
export function mapGuestToDto(id: number, displayName: string): UserDto {
    return {
        id,
        username: displayName,
        isAdmin: false,
        profilePictureUrl: null,
        isGuest: true
    };
}
