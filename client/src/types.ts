
export interface SeatData {
    id: string;
    section: string;
    row: number;
    seat: number;
    x: number;
    y: number;
    status: 'available' | 'taken' | 'reserved';
    price: number;
}

export interface VenueData {
    venueName: string;
    seats: SeatData[];
}
