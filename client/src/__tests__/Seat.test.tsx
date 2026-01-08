import { render, screen, fireEvent } from '@testing-library/react';
import { Seat } from '../components/Seat';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { SeatData } from '../types';

describe('Seat Component', () => {
  const mockSeat: SeatData = {
    id: '1',
    section: 'Test',
    row: 1,
    seat: 1,
    x: 0,
    y: 0,
    status: 'available',
    price: 100
  };

  const onSelect = vi.fn();
  const onHover = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders available seat correctly', () => {
    render(<Seat data={mockSeat} isSelected={false} onSelect={onSelect} onHover={onHover} />);
    const seatElement = screen.getByLabelText('Seat 1-1, Price $100');
    expect(seatElement).toBeInTheDocument();
  });

  it('handles click selection', () => {
    render(<Seat data={mockSeat} isSelected={false} onSelect={onSelect} onHover={onHover} />);
    const seatElement = screen.getByRole('button');
    fireEvent.click(seatElement);
    expect(onSelect).toHaveBeenCalledWith(mockSeat);
  });

  it('renders taken seat as disabled', () => {
    const takenSeat: SeatData = { ...mockSeat, status: 'taken' };
    render(<Seat data={takenSeat} isSelected={false} onSelect={onSelect} onHover={onHover} />);
    
    const seatElement = screen.getByRole('button');
    // We set tabIndex -1 and aria-disabled, but maybe pointer-events in CSS. 
    // Let's check aria-disabled
    expect(seatElement).toHaveAttribute('aria-disabled', 'true');
    
    fireEvent.click(seatElement);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
