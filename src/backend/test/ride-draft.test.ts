import { expect, test } from 'bun:test';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { EventsRepository, EventWithRelations } from '../src/events/events.repository.js';
import { EventsService } from '../src/events/events.service.js';

test('limits ride drafts to eligible viewers and imports each leg’s seats and guest assignments', async () => {
    const event = {
        id: 1,
        hostId: 10,
        title: 'Carpool',
        location: 'Venue',
        locationDetails: { lat: 41.9028, lon: 12.4964 },
        coHosts: [{ userId: 11 }],
        participants: [
            {
                userId: 20,
                user: { username: 'Driver', authId: 'auth-driver' },
                status: 'ACCEPTED',
                transportMode: 'DRIVER',
                vehicleSeats: 4,
                vehicleSeatsOutbound: 0,
                vehicleSeatsReturn: 0
            },
            {
                userId: 21,
                user: { username: 'Split Driver', authId: 'auth-split' },
                status: 'ACCEPTED',
                transportMode: 'DRIVER',
                vehicleSeats: 5,
                vehicleSeatsOutbound: 5,
                vehicleSeatsReturn: 2
            },
            { userId: 22, status: 'PENDING', transportMode: 'NEEDS_RIDE' },
            { userId: 23, status: 'ACCEPTED', transportMode: 'SELF' },
            {
                userId: null,
                guestParticipantId: 1,
                guestParticipant: { displayName: 'Guest' },
                status: 'ACCEPTED',
                transportMode: 'NEEDS_RIDE'
            },
            {
                userId: null,
                guestParticipantId: 2,
                guestParticipant: { displayName: 'Other guest' },
                status: 'ACCEPTED',
                transportMode: 'NEEDS_RIDE'
            }
        ],
        rideAssignments: [
            { passengerId: -1, driverId: 20, direction: 'OUTBOUND' },
            { passengerId: -2, driverId: 21, direction: 'OUTBOUND' },
            { passengerId: -2, driverId: 20, direction: 'RETURN' }
        ]
    } as EventWithRelations;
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
