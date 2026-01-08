
import React from 'react';
import type { SeatData } from '../types';

interface BookingSummaryProps {
  selectedSeats: SeatData[];
  onRemove: (seat: SeatData) => void;
  onCheckout: () => void;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({ selectedSeats, onRemove, onCheckout }) => {
  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="booking-summary">
      <div className="seats-list">
        <h3>Selected ({selectedSeats.length}/8)</h3>
        <div className="chips-container">
          {selectedSeats.map(s => (
            <div key={s.id} onClick={() => onRemove(s)} className="seat-chip">
              {s.section} - R{s.row}:S{s.seat} <span className="price">${s.price}</span> ✕
            </div>
          ))}
          {selectedSeats.length === 0 && <span className="empty-msg">Select seats from the map</span>}
        </div>
      </div>
      
      <div className="checkout-action">
        <div className="total-price">Total: ${total}</div>
        <button 
          className="btn-primary"
          onClick={onCheckout}
          disabled={selectedSeats.length === 0}
        >
          Checkout
        </button>
      </div>
    </div>
  );
};
