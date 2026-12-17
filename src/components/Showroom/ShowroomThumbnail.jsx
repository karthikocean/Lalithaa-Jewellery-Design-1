function ShowroomThumbnail({ scene, isActive, onSelect }) {
  return (
    <button
      type="button"
      className={`showroom-thumb-card ${isActive ? 'is-active' : ''}`}
      onClick={() => onSelect(scene.id)}
      aria-current={isActive ? 'true' : undefined}
      title={`${scene.floorLabel} — ${scene.title}`}
    >
      <div className="showroom-thumb-media">
        <img
          src={scene.thumbnail}
          alt={`${scene.title} (${scene.floorLabel})`}
          loading="lazy"
          className="showroom-thumb-img"
        />
        <span className="showroom-thumb-scrim" aria-hidden="true" />
      </div>
      <span className="showroom-thumb-label">{scene.shortTitle}</span>
    </button>
  );
}

export default ShowroomThumbnail;
