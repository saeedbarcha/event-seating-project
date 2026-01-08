
import React from 'react';
import type { SeatData } from '../types';

interface SeatProps {
  data: SeatData;
  isSelected: boolean;
  onSelect: (seat: SeatData) => void;
  onHover: (seat: SeatData | null) => void;
}

const SeatComponent: React.FC<SeatProps> = ({ data, isSelected, onSelect, onHover }) => {
  const { x, y, status, price } = data;
  const isTaken = status === 'taken';
  const r = 10; 

  // Color logic
  let fill = '#ddd'; 
  if (isTaken) fill = '#ccc'; 
  else if (isSelected) fill = '#4CAF50'; 
  else {
      if (price >= 150) fill = '#FFD700';
      else if (price >= 100) fill = '#1E90FF'; 
      else fill = '#CD7F32'; 
  }

  const handleInteraction = () => onHover(data);
  const handleLeave = () => onHover(null);

  return (
    <g transform={`translate(${x}, ${y})`} style={{ cursor: isTaken ? 'not-allowed' : 'pointer' }}>
      <circle
        cx={15} 
        cy={15}
        r={r}
        fill={fill}
        stroke={isSelected ? '#fff' : 'none'}
        strokeWidth={2}
        onClick={() => !isTaken && onSelect(data)}
        onMouseEnter={handleInteraction}
        onMouseLeave={handleLeave}
        onFocus={handleInteraction}
        onBlur={handleLeave}
        role="button"
        aria-label={`Seat ${data.row}-${data.seat}, Price $${price}`}
        aria-disabled={isTaken}
        tabIndex={isTaken ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            if (!isTaken) onSelect(data);
          }
        }}
      />
    </g>
  );
};

export const Seat = React.memo(SeatComponent, (prev, next) => {
  // Only re-render if selection changed or status changed
  return prev.isSelected === next.isSelected && prev.data.status === next.data.status;
});
