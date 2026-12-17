import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';

function ViewerControls({
  isAutoRotating,
  onPrevScene,
  onNextScene,
  onToggleAutorotate,
  onResetView,
  onZoomOut,
  onZoomIn,
}) {
  return (
    <div className="viewer-floating-controls" role="toolbar" aria-label="Panorama controls">
      <button
        type="button"
        className="viewer-ctrl-btn"
        aria-label="Previous section"
        title="Previous section"
        onClick={onPrevScene}
      >
        <ChevronLeft size={16} strokeWidth={1.7} />
      </button>

      <button
        type="button"
        className="viewer-ctrl-btn"
        aria-label="Next section"
        title="Next section"
        onClick={onNextScene}
      >
        <ChevronRight size={16} strokeWidth={1.7} />
      </button>

      <span className="viewer-ctrl-divider" aria-hidden="true" />

      <button
        type="button"
        className={`viewer-ctrl-btn ${isAutoRotating ? 'is-active' : ''}`}
        aria-label={isAutoRotating ? 'Pause auto rotation' : 'Start slow auto rotation'}
        title={isAutoRotating ? 'Pause auto rotation' : 'Slow auto rotation'}
        onClick={onToggleAutorotate}
      >
        {isAutoRotating ? (
          <Pause size={14} strokeWidth={1.7} />
        ) : (
          <Play size={14} strokeWidth={1.7} />
        )}
      </button>

      <button
        type="button"
        className="viewer-ctrl-btn"
        aria-label="Reset camera orientation"
        title="Reset view"
        onClick={onResetView}
      >
        <RotateCcw size={14} strokeWidth={1.7} />
      </button>

      <span className="viewer-ctrl-divider" aria-hidden="true" />

      <button
        type="button"
        className="viewer-ctrl-btn"
        aria-label="Zoom out"
        title="Zoom out"
        onClick={onZoomOut}
      >
        <Minus size={15} strokeWidth={1.7} />
      </button>

      <button
        type="button"
        className="viewer-ctrl-btn"
        aria-label="Zoom in"
        title="Zoom in"
        onClick={onZoomIn}
      >
        <Plus size={15} strokeWidth={1.7} />
      </button>
    </div>
  );
}

export default ViewerControls;
