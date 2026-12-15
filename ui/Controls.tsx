import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { useConfigurator } from '../core/store';
import { prepareImage } from '../utils/image';
import { contrastColor } from '../utils/color';

export default function Controls() {
  const product = useConfigurator((s) => s.product);
  const sectionId = useConfigurator((s) => s.selectedSectionId);
  const section = useConfigurator((s) => s.config.sections[sectionId]);
  const selectedLayerId = useConfigurator((s) => s.selectedLayerId);
  const fileInput = useRef<HTMLInputElement>(null);

  // Actions never change, so reading them once from the store is fine
  const { selectSection, setColor, setVariant, addLayer, updateLayer, removeLayer, bringToFront } =
    useConfigurator.getState();

  const def = product.sections.find((s) => s.id === sectionId)!;
  const layer = section.layers.find((l) => l.id === selectedLayerId);

  // Adds a text layer in the middle of the section
  const addText = () =>
    addLayer(sectionId, {
      type: 'text',
      text: 'Your text',
      fontFamily: product.fonts[0],
      fontSize: 0.2,
      color: contrastColor(section.color),
      x: 0.5,
      y: 0.5,
      rotation: 0,
      scale: 1,
    });

  // Shrinks the chosen file, then adds it as an image layer
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const img = await prepareImage(file);
    addLayer(sectionId, { type: 'image', ...img, x: 0.5, y: 0.5, rotation: 0, scale: 1 });
  };

  return (
    <div className="controls">
      {/* Tabs: one per section, so each part is customized independently */}
      <div className="tabs">
        {product.sections.map((s) => (
          <button
            key={s.id}
            className={s.id === sectionId ? 'tab active' : 'tab'}
            onClick={() => selectSection(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Material / variant */}
      <label className="field">
        <span>Material</span>
        <select value={section.variantId} onChange={(e) => setVariant(sectionId, e.target.value)}>
          {def.variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
              {v.priceDelta > 0 ? ` (+${v.priceDelta})` : ''}
            </option>
          ))}
        </select>
      </label>

      {/* Color */}
      <div className="field">
        <span>Color</span>
        <div className="swatches">
          {def.colors.map((c) => (
            <button
              key={c}
              aria-label={c}
              className={c === section.color ? 'swatch selected' : 'swatch'}
              style={{ background: c }}
              onClick={() => setColor(sectionId, c)}
            />
          ))}
          <input
            type="color"
            value={section.color}
            onChange={(e) => setColor(sectionId, e.target.value)}
          />
        </div>
      </div>

      {/* Add text / upload image (only if this section allows it) */}
      {(def.allowText || def.allowImages) && (
        <div className="row">
          {def.allowText && <button onClick={addText}>+ Add text</button>}
          {def.allowImages && (
            <>
              <button onClick={() => fileInput.current?.click()}>+ Upload image</button>
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={onFile}
              />
            </>
          )}
        </div>
      )}

      {/* Settings for the selected layer */}
      {layer && (
        <div className="layer-panel">
          <h4>{layer.type === 'text' ? 'Text' : 'Image'} layer</h4>

          {layer.type === 'text' && (
            <>
              <label className="field">
                <span>Text</span>
                <input
                  type="text"
                  value={layer.text}
                  onChange={(e) => updateLayer(sectionId, layer.id, { text: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Font</span>
                <select
                  value={layer.fontFamily}
                  onChange={(e) => updateLayer(sectionId, layer.id, { fontFamily: e.target.value })}
                >
                  {product.fonts.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Text color</span>
                <input
                  type="color"
                  value={layer.color}
                  onChange={(e) => updateLayer(sectionId, layer.id, { color: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Size</span>
                <input
                  type="range"
                  min={0.05}
                  max={0.6}
                  step={0.01}
                  value={layer.fontSize}
                  onChange={(e) => updateLayer(sectionId, layer.id, { fontSize: +e.target.value })}
                />
              </label>
            </>
          )}

          <label className="field">
            <span>Rotation</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={layer.rotation}
              onChange={(e) => updateLayer(sectionId, layer.id, { rotation: +e.target.value })}
            />
          </label>
          <label className="field">
            <span>Scale</span>
            <input
              type="range"
              min={0.1}
              max={3}
              step={0.05}
              value={layer.scale}
              onChange={(e) => updateLayer(sectionId, layer.id, { scale: +e.target.value })}
            />
          </label>

          <div className="row">
            <button onClick={() => bringToFront(sectionId, layer.id)}>Bring to front</button>
            <button className="danger" onClick={() => removeLayer(sectionId, layer.id)}>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}