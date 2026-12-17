import { useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import PanoramaViewer from '../components/Showroom/PanoramaViewer';
import FloorSelector from '../components/Showroom/FloorSelector';
import ShowroomThumbnail from '../components/Showroom/ShowroomThumbnail';
import { getShowroomById } from '../data/showroomsData';
import { navigateToShowrooms } from '../utils/navigation';
import './ShowroomPage.css';

function ShowroomPage({ showroomId = 'chennai-flagship' }) {
  const viewerRef = useRef(null);
  const showroom = useMemo(() => getShowroomById(showroomId), [showroomId]);

  const [activeSceneId, setActiveSceneId] = useState(showroom.defaultSceneId);

  const activeScene = useMemo(
    () =>
      showroom.scenes.find((scene) => scene.id === activeSceneId) ||
      showroom.scenes[0],
    [showroom.scenes, activeSceneId]
  );

  const activeFloorId = activeScene.floorId;

  const activeSceneIndex = useMemo(
    () => showroom.scenes.findIndex((scene) => scene.id === activeScene.id),
    [showroom.scenes, activeScene.id]
  );

  const handleSelectScene = (sceneId) => {
    if (showroom.scenes.some((s) => s.id === sceneId)) {
      setActiveSceneId(sceneId);
    }
  };

  const handleSelectFloor = (floor) => {
    if (floor.id === activeFloorId) return;
    setActiveSceneId(floor.defaultSceneId);
  };

  const handlePrevScene = () => {
    const prevIdx =
      (activeSceneIndex - 1 + showroom.scenes.length) % showroom.scenes.length;
    setActiveSceneId(showroom.scenes[prevIdx].id);
  };

  const handleNextScene = () => {
    const nextIdx = (activeSceneIndex + 1) % showroom.scenes.length;
    setActiveSceneId(showroom.scenes[nextIdx].id);
  };

  return (
    <div className="showroom-page">
      <Header activePage="showrooms" />

      <main className="showroom-main">
        <div className="showroom-shell">
          <div className="showroom-topbar">
            <button
              type="button"
              className="showroom-back-btn"
              onClick={navigateToShowrooms}
            >
              <ArrowLeft size={15} strokeWidth={1.6} />
              <span>Back to Showrooms</span>
            </button>

            <div className="showroom-header-info">
              <div className="showroom-title-row">
                <h1 className="showroom-branch-heading">{showroom.name}</h1>
                {showroom.isDemo && (
                  <span className="showroom-top-demo-pill">
                    {showroom.demoBadge}
                  </span>
                )}
              </div>
              <p className="showroom-floor-status">
                <span>{activeScene.floorLabel}</span>
                <span className="showroom-topbar-sep" aria-hidden="true">·</span>
                <span className="showroom-scene-name">{activeScene.title}</span>
              </p>
            </div>
          </div>

          <section
            className="showroom-viewer-col"
            aria-label="360 degree virtual tour"
          >
            <PanoramaViewer
              ref={viewerRef}
              showroom={showroom}
              activeScene={activeScene}
              allScenes={showroom.scenes}
              onSelectScene={handleSelectScene}
              onPrevScene={handlePrevScene}
              onNextScene={handleNextScene}
            />

            <FloorSelector
              floors={showroom.floors}
              activeFloorId={activeFloorId}
              onSelectFloor={handleSelectFloor}
            />

            <div
              className="showroom-thumbs-strip"
              role="navigation"
              aria-label="Showroom sections"
            >
              {showroom.scenes.map((scene) => (
                <ShowroomThumbnail
                  key={scene.id}
                  scene={scene}
                  isActive={scene.id === activeScene.id}
                  onSelect={handleSelectScene}
                />
              ))}
            </div>

            {showroom.isDemo && (
              <p className="showroom-demo-footer-note">{showroom.demoDisclaimer}</p>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ShowroomPage;
