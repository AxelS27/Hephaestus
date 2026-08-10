import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { SandboxScene } from '../game/SandboxScene';
import { mapProfileService, CustomTileDefinition, DEFAULT_PRESET_TILES } from '../services/mapProfileService';
import { TileSlicerModal } from './TileSlicerModal';

interface ProfileSandboxModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileSandboxModal({ isOpen, onClose }: ProfileSandboxModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const slicerFileInputRef = useRef<HTMLInputElement>(null);
  const sceneRef = useRef<SandboxScene | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [selectedTile, setSelectedTile] = useState<string>('eraser');
  const [tileDefs, setTileDefs] = useState<Record<string, CustomTileDefinition>>({ ...DEFAULT_PRESET_TILES });

  // Slicer Modal State
  const [slicerImageSrc, setSlicerImageSrc] = useState<string | null>(null);
  const [isSlicerOpen, setIsSlicerOpen] = useState<boolean>(false);

  // Multi-Tile Select & Delete State
  const [selectedForDelete, setSelectedForDelete] = useState<Set<string>>(new Set());
  const [isSelectMode, setIsSelectMode] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    const profile = mapProfileService.getActiveProfile();
    const currentDefs = { ...DEFAULT_PRESET_TILES, ...(profile.customTiles || {}) };
    setTileDefs(currentDefs);
    setIsSelectMode(false);
    setSelectedForDelete(new Set());
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    let game: Phaser.Game | null = null;
    const timerId = setTimeout(() => {
      if (!containerRef.current) return;
      containerRef.current.innerHTML = '';

      const sandboxScene = new SandboxScene();
      sceneRef.current = sandboxScene;

      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: '100%',
        height: '100%',
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        render: {
          pixelArt: true,
          antialias: false,
          roundPixels: true,
        },
        backgroundColor: '#120e16',
        scene: [sandboxScene],
      };

      game = new Phaser.Game(config);
      gameRef.current = game;

      setTimeout(() => {
        if (game && game.scale) {
          game.scale.refresh();
        }
      }, 100);
    }, 50);

    return () => {
      clearTimeout(timerId);
      if (game) {
        game.destroy(true);
      }
      sceneRef.current = null;
      gameRef.current = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTileSelect = (tileId: string) => {
    setSelectedTile(tileId);
    if (sceneRef.current) {
      sceneRef.current.setSelectedTileType(tileId);
    }
  };

  const handleSlicerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      setSlicerImageSrc(dataUrl);
      setIsSlicerOpen(true);
    };

    reader.readAsDataURL(file);
    if (slicerFileInputRef.current) slicerFileInputRef.current.value = '';
  };

  const handleBatchImportTiles = (importedTiles: CustomTileDefinition[]) => {
    if (importedTiles.length === 0) return;

    const updatedDefs = { ...tileDefs };
    importedTiles.forEach((tile) => {
      updatedDefs[tile.id] = tile;
      if (tile.dataUrl && sceneRef.current) {
        sceneRef.current.registerCustomTile(tile.id, tile.dataUrl);
      }
    });

    setTileDefs(updatedDefs);

    const profile = mapProfileService.getActiveProfile();
    profile.customTiles = updatedDefs;
    mapProfileService.saveProfile(profile);

    // Select first imported tile
    handleTileSelect(importedTiles[0].id);
  };

  const handleToggleCollision = (tileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const existing = tileDefs[tileId];
    if (!existing) return;

    const updatedTile = { ...existing, isSolid: !existing.isSolid };
    const updatedDefs = { ...tileDefs, [tileId]: updatedTile };
    setTileDefs(updatedDefs);

    const profile = mapProfileService.getActiveProfile();
    profile.customTiles = updatedDefs;
    mapProfileService.saveProfile(profile);
  };

  const handleDeleteTile = (tileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedDefs = { ...tileDefs };
    delete updatedDefs[tileId];
    setTileDefs(updatedDefs);

    const profile = mapProfileService.getActiveProfile();
    profile.customTiles = updatedDefs;
    mapProfileService.saveProfile(profile);

    if (selectedTile === tileId) {
      handleTileSelect('eraser');
    }
  };

  const handleCellClick = (tileId: string) => {
    if (isSelectMode) {
      const nextSet = new Set(selectedForDelete);
      if (nextSet.has(tileId)) {
        nextSet.delete(tileId);
      } else {
        nextSet.add(tileId);
      }
      setSelectedForDelete(nextSet);
    } else {
      handleTileSelect(tileId);
    }
  };

  const handleToggleSelectAll = () => {
    if (selectedForDelete.size === Object.keys(tileDefs).length) {
      setSelectedForDelete(new Set());
    } else {
      setSelectedForDelete(new Set(Object.keys(tileDefs)));
    }
  };

  const handleDeleteAction = () => {
    if (selectedForDelete.size > 0) {
      if (window.confirm(`⚠️ Apakah Anda yakin ingin menghapus ${selectedForDelete.size} tile terpilih dari palette & peta?`)) {
        const updatedDefs = { ...tileDefs };
        selectedForDelete.forEach((id) => {
          delete updatedDefs[id];
        });
        setTileDefs(updatedDefs);

        const profile = mapProfileService.getActiveProfile();
        profile.customTiles = updatedDefs;
        mapProfileService.saveProfile(profile);

        setSelectedForDelete(new Set());
        if (selectedForDelete.has(selectedTile)) {
          handleTileSelect('eraser');
        }
      }
    } else {
      if (window.confirm('⚠️ Apakah Anda yakin ingin MENGHAPUS SEMUA tile kustom & mereset peta kembali ke kondisi kosong?')) {
        const cleanDefs = { ...DEFAULT_PRESET_TILES };
        setTileDefs(cleanDefs);

        if (sceneRef.current) {
          sceneRef.current.clearAllTiles();
        }

        const profile = mapProfileService.getActiveProfile();
        profile.customTiles = cleanDefs;
        profile.tiles = {};
        mapProfileService.saveProfile(profile);
        handleTileSelect('eraser');
      }
    }
  };

  const handleSave = () => {
    if (sceneRef.current) {
      const updatedProfile = sceneRef.current.getCurrentProfileData();
      updatedProfile.customTiles = tileDefs;
      mapProfileService.saveProfile(updatedProfile);
    }
    onClose();
  };

  const handleClear = () => {
    if (window.confirm('⚠️ Apakah Anda yakin ingin menghapus seluruh tile yang dilukis di peta ini?')) {
      if (sceneRef.current) {
        sceneRef.current.clearAllTiles();
      }
    }
  };

  const handleZoomIn = () => {
    if (sceneRef.current) {
      sceneRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (sceneRef.current) {
      sceneRef.current.zoomOut();
    }
  };

  const handleRecenter = () => {
    if (sceneRef.current) {
      sceneRef.current.recenterCamera();
    }
  };

  const activeTileDef = selectedTile !== 'eraser' ? tileDefs[selectedTile] : null;

  return (
    <div className="sandbox-modal-overlay">
      <div className="sandbox-modal-card">
        {/* Header */}
        <div className="sandbox-modal-header">
          <div className="sandbox-title">
            <span>🛠️ MAP PROFILE SANDBOX</span>
            <span className="sprout-badge cyan" style={{ marginLeft: '12px', fontSize: '10px' }}>
              🖐️ Left Click: Paint | Right/Middle Click Drag: Pan | Ctrl + Scroll: Zoom
            </span>
          </div>
          <button className="sandbox-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Body Area: Left Canvas + Right Tile Explorer Sidebar */}
        <div className="sandbox-modal-body">
          <div
            className="sandbox-canvas-wrapper"
            style={{ width: '100%', height: '100%', minHeight: '450px', position: 'relative' }}
          >
            {/* Dedicated Phaser Canvas Container */}
            <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

            {/* Floating Camera Controls Overlay */}
            <div className="sandbox-floating-controls">
              <button
                className="sandbox-control-btn"
                onClick={handleZoomIn}
                title="Zoom In (+)"
              >
                🔍+
              </button>
              <button
                className="sandbox-control-btn"
                onClick={handleZoomOut}
                title="Zoom Out (-)"
              >
                🔍-
              </button>
              <button
                className="sandbox-control-btn"
                onClick={handleRecenter}
                title="Recenter Camera to Center"
              >
                🎯 CENTER
              </button>
            </div>
          </div>

          {/* Right Sidebar Tile Explorer */}
          <aside className="sandbox-right-sidebar">
            <div className="sidebar-section-header">
              <span className="sidebar-title">🎨 TILE PALETTE</span>
              <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                <button
                  className="sprout-btn primary"
                  style={{ fontSize: '9px', padding: '6px 4px', flex: 1, textAlign: 'center' }}
                  onClick={() => slicerFileInputRef.current?.click()}
                  title="Upload 1 PNG tileset containing multiple tiles to slice"
                >
                  ✂️ SLICE PNG
                </button>
                <button
                  className={`sprout-btn ${isSelectMode ? 'gold' : 'cyan'}`}
                  style={{ fontSize: '9px', padding: '6px 4px', flex: 1, textAlign: 'center' }}
                  onClick={() => {
                    const nextMode = !isSelectMode;
                    setIsSelectMode(nextMode);
                    if (!nextMode) setSelectedForDelete(new Set());
                  }}
                  title="Toggle Select Mode for Batch Deletion"
                >
                  {isSelectMode ? '✓ SELECTING' : '☑️ SELECT'}
                </button>
                {isSelectMode && (
                  <button
                    className="sprout-btn danger"
                    style={{ fontSize: '9px', padding: '6px 4px', flex: 1, textAlign: 'center' }}
                    onClick={handleDeleteAction}
                    title={selectedForDelete.size > 0 ? `Delete ${selectedForDelete.size} selected tiles` : 'Delete All Custom Tiles & Reset'}
                  >
                    🗑️ {selectedForDelete.size > 0 ? `DEL (${selectedForDelete.size})` : 'DELETE'}
                  </button>
                )}
              </div>

              {isSelectMode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                  <button
                    className="sprout-btn"
                    style={{ fontSize: '8px', padding: '2px 6px', background: '#3a2232' }}
                    onClick={handleToggleSelectAll}
                  >
                    {selectedForDelete.size === Object.keys(tileDefs).length ? 'Deselect All' : 'Select All Tiles'}
                  </button>
                  <span className="sprout-badge gold" style={{ fontSize: '8px' }}>
                    {selectedForDelete.size} selected
                  </span>
                </div>
              )}

              <input
                type="file"
                ref={slicerFileInputRef}
                accept="image/png, image/jpeg, image/webp, image/svg+xml"
                style={{ display: 'none' }}
                onChange={handleSlicerFileUpload}
              />
            </div>

            <div className="sandbox-tile-grid">
              {/* Eraser Cell */}
              <div
                className={`sandbox-grid-cell ${selectedTile === 'eraser' ? 'active' : ''}`}
                onClick={() => handleCellClick('eraser')}
                title="Eraser 🧹"
                style={{ borderColor: '#e43b44' }}
              >
                <span className="grid-cell-icon">🧹</span>
              </div>

              {/* Tile Cells */}
              {Object.values(tileDefs)
                .filter((t): t is CustomTileDefinition => Boolean(t && t.id))
                .map((t) => {
                const isSelectedForDel = selectedForDelete.has(t.id);
                return (
                  <div
                    key={t.id}
                    className={`sandbox-grid-cell ${selectedTile === t.id ? 'active' : ''} ${isSelectedForDel ? 'selected-delete' : ''}`}
                    onClick={() => handleCellClick(t.id)}
                    title={`${t.name || t.id} (${t.isSolid ? 'Solid 🛑' : 'Pass 🚶'})`}
                    style={{
                      borderColor: isSelectedForDel
                        ? '#ff6b6b'
                        : selectedTile === t.id
                        ? '#2ce8f5'
                        : t.color || '#472d3c',
                    }}
                  >
                    {t.dataUrl ? (
                      <img src={t.dataUrl} alt={t.name || t.id} className="grid-cell-img" />
                    ) : (
                      <span className="grid-cell-color" style={{ background: t.color }} />
                    )}

                    {/* Multi-Select Checkmark Overlay */}
                    {isSelectedForDel && (
                      <span className="grid-select-check">✓</span>
                    )}

                    {/* Collision Badge */}
                    {!isSelectMode && (
                      <span
                        className="grid-collision-dot"
                        onClick={(e) => handleToggleCollision(t.id, e)}
                        title={t.isSolid ? 'Solid / Collidable (Click to toggle)' : 'Walkable / Pass (Click to toggle)'}
                      >
                        {t.isSolid ? '🛑' : '🚶'}
                      </span>
                    )}

                    {/* Delete button for custom tiles */}
                    {!isSelectMode && t.id.startsWith('custom_') && (
                      <span
                        className="grid-cell-del"
                        onClick={(e) => handleDeleteTile(t.id, e)}
                        title="Delete Custom Tile"
                      >
                        ✕
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>

        {/* Footer Actions */}
        <div className="sandbox-modal-footer">
          <div className="sandbox-active-info">
            {activeTileDef ? (
              <span className="sprout-badge gold" style={{ fontSize: '10px' }}>
                Selected: {activeTileDef.name} ({activeTileDef.isSolid ? 'Collidable 🛑' : 'Walkable 🚶'})
              </span>
            ) : (
              <span className="sprout-badge danger" style={{ fontSize: '10px' }}>
                Selected: Eraser 🧹
              </span>
            )}
          </div>

          <div className="sandbox-actions">
            <button className="sprout-btn danger" onClick={handleClear}>
              🗑️ CLEAR MAP
            </button>
            <button className="sprout-btn success" onClick={handleSave}>
              💾 SAVE & APPLY
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Tile Slicer & Editor Modal */}
      <TileSlicerModal
        isOpen={isSlicerOpen}
        onClose={() => {
          setIsSlicerOpen(false);
          setSlicerImageSrc(null);
        }}
        imageSrc={slicerImageSrc}
        onImportTiles={handleBatchImportTiles}
      />
    </div>
  );
}
