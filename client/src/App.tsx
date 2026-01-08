
import React, { useEffect, useState, useCallback } from 'react';
import { Toaster, toast } from 'sonner';
import { SeatingMap } from './components/SeatingMap';
import { BookingSummary } from './components/BookingSummary';
import { Modal } from './components/Modal';
import type { SeatData, VenueData } from './types';
import './index.css';

const App: React.FC = () => {
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [hoveredSeat, setHoveredSeat] = useState<SeatData | null>(null);

  // Fetch venue data on mount
  useEffect(() => {
    fetch('/venue.json')
      .then(res => res.json())
      .then((data: VenueData) => {
        setSeats(data.seats);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load venue data', err);
        toast.error('Failed to load venue data');
        setLoading(false);
      });
  }, []);

  // Restore saved selection
  useEffect(() => {
    const saved = localStorage.getItem('selectedSeats');
    if (saved) {
      try {
        const ids = JSON.parse(saved);
        if (Array.isArray(ids)) {
          setSelectedIds(new Set(ids));
        }
      } catch (e) {
        console.error('Failed to parse saved selection', e);
      }
    }
  }, []);

  // Persist selection whenever it changes
  useEffect(() => {
    localStorage.setItem('selectedSeats', JSON.stringify(Array.from(selectedIds)));
  }, [selectedIds]);

  const handleSelectSeat = useCallback((seat: SeatData) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(seat.id)) {
        next.delete(seat.id);
      } else {
        if (next.size >= 8) {
          toast.warning('You can select up to 8 seats only.');
          return prev;
        }
        next.add(seat.id);
      }
      return next;
    });
  }, []);

  const handleRemoveSeat = useCallback((seat: SeatData) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.delete(seat.id);
      return next;
    });
  }, []);

  const handleCheckout = () => {
    setIsCheckoutOpen(true);
  };

  const handleConfirmPurchase = () => {
    const total = getSelectedSeats().reduce((sum, s) => sum + s.price, 0);
    // Simulate API call
    setTimeout(() => {
        setIsCheckoutOpen(false);
        setSelectedIds(new Set());
        localStorage.removeItem('selectedSeats');
        toast.success(`Purchase confirmed! charged $${total}`);
    }, 500);
  };

  const getSelectedSeats = () => {
    return seats.filter(s => selectedIds.has(s.id));
  };

  return (
    <div className="app">
      <Toaster position="top-center" richColors theme="dark" />
      <header>
        <div>
          <h1>Mega Arena Seating</h1>
          <div className="subtitle">
            {hoveredSeat ? (
               <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>
                 {hoveredSeat.section} • Row {hoveredSeat.row} • Seat {hoveredSeat.seat} • ${hoveredSeat.price} ({hoveredSeat.status})
               </span>
            ) : (
                `Interactive SVG Map • ${seats.length.toLocaleString()} Seats`
            )}
            </div>
        </div>
        <div className="hidden-mobile" style={{fontSize: '0.85rem', color: '#888'}}>
          Scroll to Zoom • Drag to Pan
        </div>
      </header>
      <main>
        <SeatingMap 
          seats={seats} 
          selectedSeats={selectedIds} 
          onSelectSeat={handleSelectSeat} 
          loading={loading}
          onHoverSeat={setHoveredSeat}
        />
      </main>
      <BookingSummary 
        selectedSeats={getSelectedSeats()} 
        onRemove={handleRemoveSeat} 
        onCheckout={handleCheckout}
      />

      <Modal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title="Confirm Booking"
      >
        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
          {getSelectedSeats().map(seat => (
            <div key={seat.id} style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '10px 0', 
              borderBottom: '1px solid #333' 
            }}>
              <span>{seat.section} • Row {seat.row} • Seat {seat.seat}</span>
              <span style={{ fontWeight: 'bold' }}>${seat.price}</span>
            </div>
          ))}
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', fontSize: '1.2rem', fontWeight: 'bold' }}>
            <span>Total</span>
            <span>${getSelectedSeats().reduce((sum, s) => sum + s.price, 0)}</span>
        </div>

        <button
          onClick={handleConfirmPurchase}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '12px',
            background: '#007BFF',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '1rem',
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          Confirm Purchase
        </button>
      </Modal>
    </div>
  );
};

export default App;
