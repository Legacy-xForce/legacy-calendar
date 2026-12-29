import { expect, test } from 'bun:test';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { EventsRepository, EventWithRelations } from '../src/events/events.repository.js';
import { EventsService } from '../src/events/events.service.js';

function user(id: number, username: string, authId: string): EventWithRelations['host'] {
    return {
        id,
        username,
        authId,
        isAdmin: false,
        paypalUsername: null,
        ibanNumber: null,
        ibanAccountHolder: null,
        revolutUsername: null
    };
}

test('limits ride drafts to eligible viewers and imports each leg’s seats and guest assignments', async () => {
    const eventId = 1;
    const createdAt = new Date('2026-12-29T12:00:00Z');
    type Attendance = EventWithRelations['participants'][number];
    const attendances: Partial<Attendance>[] = [
        {
            userId: 20,
            user: user(20, 'Driver', 'auth-driver'),
            transportMode: 'DRIVER',
            vehicleSeats: 4
        },
        {
            userId: 21,
            user: user(21, 'Split Driver', 'auth-split'),
            transportMode: 'DRIVER',
            vehicleSeats: 5,
            vehicleSeatsOutbound: 5,
            vehicleSeatsReturn: 2
        },
        { userId: 22, user: user(22, 'Pending', 'auth-pending'), status: 'PENDING' },
        { userId: 23, user: user(23, 'Independent', 'auth-independent'), transportMode: 'SELF' },
        { guestParticipantId: 1, guestParticipant: { id: 1, displayName: 'Guest' } },
        { guestParticipantId: 2, guestParticipant: { id: 2, displayName: 'Other guest' } }
    ];
    const event: EventWithRelations = {
        id: eventId,
        hostId: 10,
        host: user(10, 'Host', 'auth-host'),
        title: 'Carpool',
        color: null,
        description: null,
        location: 'Venue',
        locationDetails: { lat: 41.9028, lon: 12.4964 },
        startTime: createdAt,
        endTime: null,
        updatedAt: createdAt,
        isOpen: true,
        isPrivate: true,
        participationDeadline: null,
        features: [],
        coHosts: [{ eventId, userId: 11, user: user(11, 'Co-host', 'auth-cohost'), addedAt: createdAt }],
        participants: attendances.map((attendance, index) => ({
            id: index + 1,
            eventId,
            createdAt,
            userId: null,
            user: null,
            guestParticipantId: null,
            guestParticipant: null,
            status: 'ACCEPTED',
            transportMode: 'NEEDS_RIDE',
            vehicleSeats: 0,
            vehicleSeatsOutbound: 0,
            vehicleSeatsReturn: 0,
            hasPaid: false,
            features: [],
            ...attendance
        })),
        rideAssignments: [
            { id: 1, eventId, passengerId: -1, driverId: 20, direction: 'OUTBOUND' },
            { id: 2, eventId, passengerId: -2, driverId: 21, direction: 'OUTBOUND' },
            { id: 3, eventId, passengerId: -2, driverId: 20, direction: 'RETURN' }
        ]
    };
    const repository = {
        findOne: (id: number, userId: number) => Promise.resolve(id === event.id && userId !== 99 ? event : null)
    } as EventsRepository;
    const service = new EventsService(repository, {} as never, {} as never, {} as never);

    await expect(service.rideDraft(1, 99, 'return')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.rideDraft(1, 22, 'return')).rejects.toBeInstanceOf(ForbiddenException);

    const outbound = await service.rideDraft(1, 11, 'outbound');
    const returning = await service.rideDraft(1, 20, 'return');
    expect(returning.point).toEqual({ latitude: 41.9028, longitude: 12.4964 });
    expect(returning.participants).toHaveLength(4);
    expect(outbound.participants.find((person) => person.id === 21)?.passengerSeats).toBe(4);
    expect(returning.participants.find((person) => person.id === 21)?.passengerSeats).toBe(1);
    expect(returning.participants.find((person) => person.id === 20)).toMatchObject({
        authId: 'auth-driver',
        passengerSeats: 3
    });
    expect(returning.participants.find((person) => person.id === -1)).toMatchObject({
        authId: null,
        role: 'passenger',
        driverId: 20
    });
    expect(returning.participants.find((person) => person.id === -2)?.driverId).toBe(20);
});
