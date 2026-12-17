import { Building2, Layers } from 'lucide-react';

function FloorSelector({ floors, activeFloorId, onSelectFloor }) {
  return (
    <div className="showroom-floor-selector" role="tablist" aria-label="Showroom floors">
      {floors.map((floor, index) => {
        const isActive = floor.id === activeFloorId;
        const Icon = index === 0 ? Building2 : Layers;
        return (
          <button
            key={floor.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`floor-pill-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectFloor(floor)}
          >
            <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>{floor.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default FloorSelector;
