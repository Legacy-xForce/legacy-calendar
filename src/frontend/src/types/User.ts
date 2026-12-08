export interface CreateUserDto {
    username: string;
    password: string;
    isAdmin?: boolean;
}

export interface UpdateUserDto {
    username?: string;
    password?: string;
    isAdmin?: boolean;
}

export interface UpdatePaymentInfoDto {
    paypalUsername?: string;
    ibanNumber?: string;
    ibanAccountHolder?: string;
    revolutUsername?: string;
}

export interface PaymentInfo {
    paypalUsername?: string | null;
    ibanNumber?: string | null;
    ibanAccountHolder?: string | null;
    revolutUsername?: string | null;
}

export interface User extends PaymentInfo {
    id: number;
    username: string;
    profilePictureUrl?: string | null;
    isAdmin: boolean;
    isGuest?: boolean;
}
