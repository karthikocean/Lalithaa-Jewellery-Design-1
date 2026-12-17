import { ChevronDown, MapPin } from 'lucide-react';

function SceneNavigation({
  showroomName,
  activeScene,
  isDemo,
  demoBadge,
}) {
  return (
    <div className="viewer-scene-hud">
      <div className="viewer-scene-card">
        <div className="viewer-scene-title-row">
          <MapPin size={13} strokeWidth={1.6} className="viewer-scene-pin" aria-hidden="true" />
          <span className="viewer-showroom-name">{showroomName}</span>
          <ChevronDown size={13} strokeWidth={1.6} className="viewer-scene-chevron" aria-hidden="true" />
        </div>
        <div className="viewer-scene-subrow">
          <span>{activeScene.floorLabel}</span>
          <span className="viewer-hud-dot" aria-hidden="true">•</span>
          <span className="viewer-scene-current">{activeScene.title}</span>
        </div>
      </div>

      {isDemo && (
        <span className="viewer-demo-pill" title="Sample 360° demo interiors">
          {demoBadge || 'Demo Virtual Showroom'}
        </span>
      )}
    </div>
  );
}

export default SceneNavigation;
