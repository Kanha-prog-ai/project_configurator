
import SectionEditor from './editor2d/SectionEditor';
import Controls from './ui/Controls';
import Preview3D from './preview3d/Preview3D';
import { useConfigurator } from './core/store';

export default function App() {
  const product = useConfigurator((s) => s.product);
  const selectedSectionId = useConfigurator(
    (s) => s.selectedSectionId
  );

  const section = product.sections.find(
    (item) => item.id === selectedSectionId
  );

  if (!section) return null;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f4f5f7',
        padding: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#222',
        boxSizing: 'border-box',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Mug Studio</h1>
          <p style={{ color: '#777', marginBottom: 0 }}>
            Customize your product
          </p>
        </div>
        <strong>{product.name}</strong>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'minmax(220px, 0.8fr) minmax(350px, 1.5fr) minmax(300px, 1fr)',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        <section
          style={{
            background: '#fff',
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #ddd',
          }}
        >
          <h2>Customize</h2>
          <Controls />
        </section>

        <section
          style={{
            background: '#fff',
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #ddd',
          }}
        >
          <h2>2D Design Editor</h2>
          <SectionEditor section={section} />
        </section>

        <section
          style={{
            background: '#fff',
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #ddd',
          }}
        >
          <h2>3D Preview</h2>
          <div style={{ height: '420px', width: '100%' }}>
            <Preview3D />
          </div>
        </section>
      </div>
    </div>
  );
}
