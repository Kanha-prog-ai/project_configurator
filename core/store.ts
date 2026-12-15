
import { create } from 'zustand';
import type {
  Design,
  Layer,
  NewLayer,
  ProductDef,
  SectionConfig,
  PriceQuote,
} from './types';
import { mug } from './products/mug';

interface StoreState {
  product: ProductDef;
  config: {
    sections: Record<string, SectionConfig>;
  };
  design: Design;
  selectedSectionId: string;
  selectedLayerId: string | null;
  quote: PriceQuote | null;

  selectSection: (id: string) => void;
  selectLayer: (id: string | null) => void;
  addLayer: (sectionId: string, layer: NewLayer) => void;
  updateLayer: (
    sectionId: string,
    layerId: string,
    updates: Partial<Layer>
  ) => void;
  removeLayer: (sectionId: string, layerId: string) => void;
  bringToFront: (sectionId: string, layerId: string) => void;
  setColor: (sectionId: string, color: string) => void;
  setVariant: (sectionId: string, variantId: string) => void;
  setBackground: (sectionId: string, color: string) => void;
  setQuote: (quote: PriceQuote | null) => void;
}

const initialSections: Record<string, SectionConfig> =
  Object.fromEntries(
    mug.sections.map((section) => [
      section.id,
      {
        color: section.colors[0],
        variantId: section.variants[0].id,
        layers: [],
      },
    ])
  );

const initialDesign: Design = {
  layers: Object.fromEntries(
    mug.sections.map((section) => [section.id, []])
  ),
  background: Object.fromEntries(
    mug.sections.map((section) => [
      section.id,
      section.colors[0],
    ])
  ),
};

export const useStore = create<StoreState>((set) => ({
  product: mug,
  config: { sections: initialSections },
  design: initialDesign,
  selectedSectionId: mug.sections[0].id,
  selectedLayerId: null,
  quote: null,

  setQuote: (quote) => set({ quote }),

  selectSection: (id) =>
    set({
      selectedSectionId: id,
      selectedLayerId: null,
    }),

  selectLayer: (id) =>
    set({ selectedLayerId: id }),

  addLayer: (sectionId, newLayer) =>
    set((state) => {
      const layer = {
        ...newLayer,
        id: crypto.randomUUID(),
        zIndex: state.config.sections[sectionId].layers.length,
      } as Layer;

      return {
        selectedLayerId: layer.id,
        config: {
          ...state.config,
          sections: {
            ...state.config.sections,
            [sectionId]: {
              ...state.config.sections[sectionId],
              layers: [
                ...state.config.sections[sectionId].layers,
                layer,
              ],
            },
          },
        },
        design: {
          ...state.design,
          layers: {
            ...state.design.layers,
            [sectionId]: [
              ...state.design.layers[sectionId],
              layer,
            ],
          },
        },
      };
    }),

  updateLayer: (sectionId, layerId, updates) =>
    set((state) => {
      const update = (layers: Layer[]) =>
        layers.map((layer) =>
          layer.id === layerId
            ? { ...layer, ...updates } as Layer
            : layer
        );

      return {
        config: {
          ...state.config,
          sections: {
            ...state.config.sections,
            [sectionId]: {
              ...state.config.sections[sectionId],
              layers: update(
                state.config.sections[sectionId].layers
              ),
            },
          },
        },
        design: {
          ...state.design,
          layers: {
            ...state.design.layers,
            [sectionId]: update(
              state.design.layers[sectionId]
            ),
          },
        },
      };
    }),

  removeLayer: (sectionId, layerId) =>
    set((state) => {
      const remove = (layers: Layer[]) =>
        layers.filter((layer) => layer.id !== layerId);

      return {
        selectedLayerId:
          state.selectedLayerId === layerId
            ? null
            : state.selectedLayerId,
        config: {
          ...state.config,
          sections: {
            ...state.config.sections,
            [sectionId]: {
              ...state.config.sections[sectionId],
              layers: remove(
                state.config.sections[sectionId].layers
              ),
            },
          },
        },
        design: {
          ...state.design,
          layers: {
            ...state.design.layers,
            [sectionId]: remove(
              state.design.layers[sectionId]
            ),
          },
        },
      };
    }),

  bringToFront: (sectionId, layerId) =>
    set((state) => {
      const reorder = (layers: Layer[]) => {
        const sorted = layers.filter(
          (layer) => layer.id !== layerId
        );
        const selected = layers.find(
          (layer) => layer.id === layerId
        );

        return selected
          ? [
              ...sorted,
              { ...selected, zIndex: sorted.length },
            ]
          : layers;
      };

      return {
        config: {
          ...state.config,
          sections: {
            ...state.config.sections,
            [sectionId]: {
              ...state.config.sections[sectionId],
              layers: reorder(
                state.config.sections[sectionId].layers
              ),
            },
          },
        },
        design: {
          ...state.design,
          layers: {
            ...state.design.layers,
            [sectionId]: reorder(
              state.design.layers[sectionId]
            ),
          },
        },
      };
    }),

  setColor: (sectionId, color) =>
    set((state) => ({
      config: {
        ...state.config,
        sections: {
          ...state.config.sections,
          [sectionId]: {
            ...state.config.sections[sectionId],
            color,
          },
        },
      },
      design: {
        ...state.design,
        background: {
          ...state.design.background,
          [sectionId]: color,
        },
      },
    })),

  setVariant: (sectionId, variantId) =>
    set((state) => ({
      config: {
        ...state.config,
        sections: {
          ...state.config.sections,
          [sectionId]: {
            ...state.config.sections[sectionId],
            variantId,
          },
        },
      },
    })),

  setBackground: (sectionId, color) =>
    set((state) => ({
      config: {
        ...state.config,
        sections: {
          ...state.config.sections,
          [sectionId]: {
            ...state.config.sections[sectionId],
            color,
          },
        },
      },
      design: {
        ...state.design,
        background: {
          ...state.design.background,
          [sectionId]: color,
        },
      },
    })),
}));

export const useConfigurator = useStore;
