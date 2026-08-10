import { useEffect, useRef, useState } from 'react';
import { CustomTileDefinition } from '../services/mapProfileService';

interface TileSlicerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string | null;
  onImportTiles: (importedTiles: CustomTileDefinition[]) => void;
}

export function TileSlicerModal({ isOpen, onClose, imageSrc, onImportTiles }: TileSlicerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tileWidth, setTileWidth] = useState<number>(16);
  const [tileHeight, setTileHeight] = useState<number>(16);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [isSolid, setIsSolid] = useState<boolean>(false);
  const [namePrefix, setNamePrefix] = useState<string>('Tile');
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);

  // Zoom & Pan state for Tile Slicer canvas
  const [zoom, setZoom] = useState<number>(1.0);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Reset zoom & pan when image changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setZoom(1.0);
      setPanX(0);
      setPanY(0);
    }
  }, [isOpen, imageSrc]);

  const handleZoomIn = () => setZoom((z) => Math.min(5.0, z * 1.25));
  const handleZoomOut = () => setZoom((z) => Math.max(0.4, z / 1.25));
  const handleRecenter = () => {
    setZoom(1.0);
    setPanX(0);
    setPanY(0);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((z) => Math.max(0.4, Math.min(5.0, z * zoomFactor)));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.button === 2 || e.shiftKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panX, y: e.clientY - panY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPanX(e.clientX - panStart.x);
      setPanY(e.clientY - panStart.y);
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // Load image when imageSrc changes
  useEffect(() => {
    if (!isOpen || !imageSrc) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImageObj(img);
      // Auto select all cells initially
      const cols = Math.floor(img.width / 16);
      const rows = Math.floor(img.height / 16);
      const initialSet = new Set<string>();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          initialSet.add(`${r}_${c}`);
        }
      }
      setSelectedCells(initialSet);
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  // Redraw canvas whenever image, grid dimensions, or selection changes
  useEffect(() => {
    if (!canvasRef.current || !imageObj) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = imageObj.width;
    canvas.height = imageObj.height;

    // Draw background image
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imageObj, 0, 0);

    const cols = Math.floor(imageObj.width / tileWidth);
    const rows = Math.floor(imageObj.height / tileHeight);

    // Draw cell selection highlights
    selectedCells.forEach((key) => {
      const [r, c] = key.split('_').map(Number);
      if (c < cols && r < rows) {
        ctx.fillStyle = 'rgba(44, 232, 245, 0.45)';
        ctx.fillRect(c * tileWidth, r * tileHeight, tileWidth, tileHeight);
        ctx.strokeStyle = '#2ce8f5';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(c * tileWidth + 0.5, r * tileHeight + 0.5, tileWidth - 1, tileHeight - 1);
      }
    });

    // Draw grid lines overlay
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= imageObj.width; x += tileWidth) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, imageObj.height);
      ctx.stroke();
    }

    for (let y = 0; y <= imageObj.height; y += tileHeight) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(imageObj.width, y + 0.5);
      ctx.stroke();
    }
  }, [imageObj, tileWidth, tileHeight, selectedCells]);

  if (!isOpen || !imageSrc) return null;

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !imageObj) return;
    const rect = canvasRef.current.getBoundingClientRect();

    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;

    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    const col = Math.floor(clickX / tileWidth);
    const row = Math.floor(clickY / tileHeight);

    const cols = Math.floor(imageObj.width / tileWidth);
    const rows = Math.floor(imageObj.height / tileHeight);

    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      const key = `${row}_${col}`;
      const nextSet = new Set(selectedCells);
      if (nextSet.has(key)) {
        nextSet.delete(key);
      } else {
        nextSet.add(key);
      }
      setSelectedCells(nextSet);
    }
  };

  const handleSelectAll = () => {
    if (!imageObj) return;
    const cols = Math.floor(imageObj.width / tileWidth);
    const rows = Math.floor(imageObj.height / tileHeight);
    const nextSet = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        nextSet.add(`${r}_${c}`);
      }
    }
    setSelectedCells(nextSet);
  };

  const handleDeselectAll = () => {
    setSelectedCells(new Set());
  };

  const handleGridSizeChange = (size: number) => {
    setTileWidth(size);
    setTileHeight(size);
    if (!imageObj) return;
    const cols = Math.floor(imageObj.width / size);
    const rows = Math.floor(imageObj.height / size);
    const nextSet = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        nextSet.add(`${r}_${c}`);
      }
    }
    setSelectedCells(nextSet);
  };

  const handleImport = () => {
    if (!imageObj || selectedCells.size === 0) return;

    const offCanvas = document.createElement('canvas');
    offCanvas.width = tileWidth;
    offCanvas.height = tileHeight;
    const offCtx = offCanvas.getContext('2d');
    if (!offCtx) return;

    const extracted: CustomTileDefinition[] = [];
    const timestamp = Date.now();
    let index = 1;

    selectedCells.forEach((key) => {
      const [r, c] = key.split('_').map(Number);
      offCtx.clearRect(0, 0, tileWidth, tileHeight);
      offCtx.drawImage(
        imageObj,
        c * tileWidth,
        r * tileHeight,
        tileWidth,
        tileHeight,
        0,
        0,
        tileWidth,
        tileHeight
      );

      const dataUrl = offCanvas.toDataURL('image/png');
      const tileId = `custom_slice_${timestamp}_${index++}`;

      extracted.push({
        id: tileId,
        name: `${namePrefix} (${r},${c})`,
        isSolid: isSolid,
        dataUrl: dataUrl,
      });
    });

    onImportTiles(extracted);
    onClose();
  };

  return (
    <div className="sandbox-modal-overlay">
      <div className="sandbox-modal-card slicer-modal-card">
        {/* Header */}
        <div className="sandbox-modal-header">
          <div className="sandbox-title">
            <span>✂️ SPRITESHEET TILE SLICER & EDITOR</span>
            <span className="sprout-badge cyan" style={{ marginLeft: '12px', fontSize: '10px' }}>
              Click cells to select/deselect tiles to import
            </span>
          </div>
          <button className="sandbox-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Body Area */}
        <div className="slicer-modal-body">
          {/* Left Slicer Canvas */}
          <div
            className="slicer-canvas-container"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onContextMenu={(e) => e.preventDefault()}
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            <canvas
              ref={canvasRef}
              className="slicer-canvas"
              onClick={(e) => {
                if (!isPanning) handleCanvasClick(e);
              }}
              style={{
                transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                transformOrigin: 'center center',
                cursor: isPanning ? 'grabbing' : 'crosshair',
              }}
            />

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
                title="Recenter View & Zoom"
              >
                🎯 CENTER
              </button>
            </div>
          </div>

          {/* Right Slicer Toolbar & Controls */}
          <aside className="slicer-controls-sidebar">
            <div className="slicer-control-group">
              <label className="slicer-label">GRID SIZE:</label>
              <div className="slicer-btn-row">
                <button
                  className={`sandbox-tile-btn ${tileWidth === 16 ? 'active' : ''}`}
                  onClick={() => handleGridSizeChange(16)}
                >
                  16 x 16
                </button>
                <button
                  className={`sandbox-tile-btn ${tileWidth === 32 ? 'active' : ''}`}
                  onClick={() => handleGridSizeChange(32)}
                >
                  32 x 32
                </button>
                <button
                  className={`sandbox-tile-btn ${tileWidth === 64 ? 'active' : ''}`}
                  onClick={() => handleGridSizeChange(64)}
                >
                  64 x 64
                </button>
              </div>
            </div>

            <div className="slicer-control-group">
              <label className="slicer-label">SELECTION:</label>
              <div className="slicer-btn-row">
                <button className="sprout-btn success" style={{ fontSize: '9px', flex: 1 }} onClick={handleSelectAll}>
                  Select All
                </button>
                <button className="sprout-btn danger" style={{ fontSize: '9px', flex: 1 }} onClick={handleDeselectAll}>
                  Clear All
                </button>
              </div>
            </div>

            <div className="slicer-control-group">
              <label className="slicer-label">COLLISION SETTING:</label>
              <button
                className={`collision-badge ${isSolid ? 'solid' : 'walkable'}`}
                style={{ fontSize: '10px', padding: '6px 10px', width: '100%', textAlign: 'center' }}
                onClick={() => setIsSolid(!isSolid)}
              >
                {isSolid ? '🛑 Solid / Collidable' : '🚶 Pass / Walkable'}
              </button>
            </div>

            <div className="slicer-control-group">
              <label className="slicer-label">TILE NAME PREFIX:</label>
              <input
                type="text"
                className="sprout-input"
                value={namePrefix}
                onChange={(e) => setNamePrefix(e.target.value)}
                style={{ width: '100%', fontSize: '11px', padding: '6px 8px' }}
              />
            </div>

            <div className="slicer-summary-box">
              <span className="sprout-badge gold" style={{ fontSize: '10px', display: 'block', textAlign: 'center' }}>
                Selected: {selectedCellCount(selectedCells.size)}
              </span>
            </div>

            <div style={{ marginTop: 'auto' }}>
              <button
                className="sprout-btn success"
                style={{ width: '100%', padding: '10px', fontSize: '11px' }}
                disabled={selectedCells.size === 0}
                onClick={handleImport}
              >
                ✨ IMPORT ({selectedCells.size}) TILES
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function selectedCellCount(count: number): string {
  if (count === 0) return '0 tiles';
  if (count === 1) return '1 tile';
  return `${count} tiles`;
}
