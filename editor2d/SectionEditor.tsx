
import { useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

import { useConfigurator } from '../core/store';
import { renderSection } from '../render/renderSection';
import type { Layer, SectionDef } from '../core/types';

export default function SectionEditor({
  section,
}: {
  section: SectionDef;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragOffset = useRef<{ x: number; y: number } | null>(null);

  const config = useConfigurator((s) => s.config.sections[section.id]);
  const layers = config?.layers ?? [];
  const selectedLayerId = useConfigurator((s) => s.selectedLayerId);
  const selectLayer = useConfigurator((s) => s.selectLayer);
  const addLayer = useConfigurator((s) => s.addLayer);
  const updateLayer = useConfigurator((s) => s.updateLayer);
  const setColor = useConfigurator((s) => s.setColor);

  const selected = layers.find((layer) => layer.id === selectedLayerId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !config) return;

    let cancelled = false;

    renderSection(canvas, section, config).then(() => {
      if (cancelled) return;
    });

    return () => {
      cancelled = true;
    };
  }, [section, config]);

  function toCanvas(e: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();

    return {
      x: ((e.clientX - rect.left) / rect.width) * section.printArea.width,
      y: ((e.clientY - rect.top) / rect.height) * section.printArea.height,
    };
  }

  function layerSize(layer: Layer) {
    const ctx = canvasRef.current!.getContext('2d')!;

    if (layer.type === 'text') {
      ctx.font = `${layer.fontSize * section.printArea.height}px ${layer.fontFamily}`;

      return {
        width: ctx.measureText(layer.text).width * layer.scale,
        height: layer.fontSize * section.printArea.height * layer.scale,
      };
    }

    return {
      width: section.printArea.width * 0.4 * layer.scale,
      height: section.printArea.height * 0.6 * layer.scale,
    };
  }

  function onPointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    const point = toCanvas(e);

    const hit = [...layers].sort((a, b) => b.zIndex - a.zIndex).find((layer) => {
      const size = layerSize(layer);
      const centerX = layer.x * section.printArea.width;
      const centerY = layer.y * section.printArea.height;

      return (
        point.x >= centerX - size.width / 2 &&
        point.x <= centerX + size.width / 2 &&
        point.y >= centerY - size.height / 2 &&
        point.y <= centerY + size.height / 2
      );
    });

    selectLayer(hit?.id ?? null);

    if (hit) {
      const centerX = hit.x * section.printArea.width;
      const centerY = hit.y * section.printArea.height;

      dragOffset.current = {
        x: point.x - centerX,
        y: point.y - centerY,
      };

      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }

  function onPointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!dragOffset.current || !selected) return;

    const point = toCanvas(e);

    updateLayer(section.id, selected.id, {
      x: (point.x - dragOffset.current.x) / section.printArea.width,
      y: (point.y - dragOffset.current.y) / section.printArea.height,
    });
  }

  function addText() {
    addLayer(section.id, {
      type: 'text',
      text: 'Your text',
      fontFamily: 'Arial',
      fontSize: 0.12,
      color: '#000000',
      x: 0.5,
      y: 0.5,
      rotation: 0,
      scale: 1,
    });
  }

  function addImage(file: File) {
    const reader = new FileReader();

    reader.onload = () => {
      addLayer(section.id, {
        type: 'image',
        src: reader.result as string,
        x: 0.5,
        y: 0.5,
        rotation: 0,
        scale: 1,
      });
    };

    reader.readAsDataURL(file);
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        <button onClick={addText}>Add text</button>

        <label>
          Add image:{' '}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) addImage(file);
              e.target.value = '';
            }}
          />
        </label>

        <label>
          Background:{' '}
          <input
            type="color"
            value={config?.color ?? '#ffffff'}
            onChange={(e) => setColor(section.id, e.target.value)}
          />
        </label>
      </div>

      {selected?.type === 'text' && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
          <input
            value={selected.text}
            onChange={(e) =>
              updateLayer(section.id, selected.id, { text: e.target.value })
            }
          />

          <input
            type="color"
            value={selected.color}
            onChange={(e) =>
              updateLayer(section.id, selected.id, { color: e.target.value })
            }
          />

          <input
            type="range"
            min={0.03}
            max={0.3}
            step={0.01}
            value={selected.fontSize}
            onChange={(e) =>
              updateLayer(section.id, selected.id, {
                fontSize: Number(e.target.value),
              })
            }
          />

          <button onClick={() => selectLayer(null)}>Deselect</button>
        </div>
      )}

      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          dragOffset.current = null;
        }}
        onPointerCancel={() => {
          dragOffset.current = null;
        }}
        style={{
          display: 'block',
          width: '100%',
          maxWidth: 900,
          border: '1px solid #ccc',
          touchAction: 'none',
          cursor: 'move',
        }}
      />
    </div>
  );
}
