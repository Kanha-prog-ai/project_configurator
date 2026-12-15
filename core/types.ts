
export interface VariantDef {
  id: string;
  label: string;
  priceDelta: number;
}

export interface SectionGeometry {
  kind: 'cylinder' | 'torus' | 'box';
  args: number[];
  position: [number, number, number];
  rotation: [number, number, number];
}

export interface SectionDef {
  id: string;
  label: string;
  width: number;
  height: number;
  printArea: {
    width: number;
    height: number;
  };
  geometry: SectionGeometry;
  colors: string[];
  variants: VariantDef[];
  allowText: boolean;
  allowImages: boolean;
}

export type SectionDefinition = SectionDef;

export interface TextLayer {
  id: string;
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
}

export interface ImageLayer {
  id: string;
  type: 'image';
  src: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
}

export type Layer = TextLayer | ImageLayer;

export type NewLayer =
  | Omit<TextLayer, 'id' | 'zIndex'>
  | Omit<ImageLayer, 'id' | 'zIndex'>;

export interface SectionConfig {
  color: string;
  variantId: string;
  layers: Layer[];
}

export type ConfigSection = SectionConfig;

export interface Design {
  layers: Record<string, Layer[]>;
  background: Record<string, string>;
}


export interface ProductDef {
  id: string;
  name: string;
  title: string;
  basePrice: number;
  currency: string;
  pricingRules: PricingRules;
  fonts: string[];
  sections: SectionDef[];
  options: Record<string, string[]>;
  shopifyVariantId?: string;
}


export interface Configuration {
  sections: Record<string, SectionConfig>;
}

export interface PriceLine {
  label: string;
  amount: number;
}

export interface PriceQuote {
  currency: string;
  lines: PriceLine[];
  total: number;
}

export interface PricingRules {
  textLayerFee: number;
  imageLayerFee: number;
  freeLayersPerSection: number;
}

export type ProductDefinition = ProductDef;

