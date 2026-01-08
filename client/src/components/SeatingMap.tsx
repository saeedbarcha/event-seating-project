
import React from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Seat } from './Seat';
import type { SeatData } from '../types';

interface SeatingMapProps {
  seats: SeatData[];
  selectedSeats: Set<string>;
  onSelectSeat: (seat: SeatData) => void;
  loading: boolean;
  onHoverSeat: (seat: SeatData | null) => void;
}

export const SeatingMap: React.FC<SeatingMapProps> = ({ seats, selectedSeats, onSelectSeat, loading, onHoverSeat }) => {
  if (loading) return <div className="loading">Loading Map...</div>;

  return (
    <div className="map-container">
      {/* 
        Using react-zoom-pan-pinch for handling the interactive map navigation 
        instead of writing custom drag/wheel handlers.
      */}
      <TransformWrapper
        initialScale={0.5}
        initialPositionX={-500}
        initialPositionY={-100}
        minScale={0.1}
        maxScale={4}
        centerOnInit={true}
      >
        <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
          <svg width={5000} height={3000} style={{ background: '#111' }}>
            {seats.map(seat => (
              <Seat 
                key={seat.id} 
                data={seat} 
                isSelected={selectedSeats.has(seat.id)}
                onSelect={onSelectSeat}
                onHover={onHoverSeat}
              />
            ))}
          </svg>
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
};
