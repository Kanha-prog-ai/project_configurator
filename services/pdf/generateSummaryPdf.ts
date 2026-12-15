import type { Configuration, PriceQuote, ProductDefinition } from '../../core/types';

interface Args {
  product: ProductDefinition;
  config: Configuration;
  quote: PriceQuote;
  orderRef: string;
  preview3d: string; // screenshot of the 3D view (PNG data URL)
  sectionImages: Record<string, string>; // flat artwork per section (PNG data URL)
}

// Builds the production summary PDF and returns it as a file (Blob).
export async function generateSummaryPdf(args: Args): Promise<Blob> {
  // The PDF libraries are loaded only when this function runs,
  // so they don't make the first page load slower.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const { product, config, quote } = args;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Where the last table ended, so the next thing can start below it
  const lastY = () =>
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 40;

  // ---------- Page 1: overview ----------
  doc.setFontSize(18).text('Production Summary', 14, 18);
  doc.setFontSize(10);
  doc.text(`Order ref: ${args.orderRef}`, 14, 26);
  doc.text(`Product: ${product.title} (${product.id})`, 14, 31);
  doc.text(`Shopify variant: ${product.shopifyVariantId}`, 14, 36);
  doc.text(`Generated: ${new Date().toISOString()}`, 14, 41);

  // 3D preview picture
  let y = 48;
  if (args.preview3d) {
    const props = doc.getImageProperties(args.preview3d);
    const w = 90;
    const h = (w * props.height) / props.width;
    doc.addImage(args.preview3d, 'PNG', 14, y, w, h);
    y += h + 6;
  }

  // Table: what was chosen for each section
  autoTable(doc, {
    startY: y,
    head: [['Section', 'Variant', 'Color', 'Layers']],
    body: product.sections.map((def) => {
      const sec = config.sections[def.id];
      const variant = def.variants.find((v) => v.id === sec.variantId);
      return [def.label, variant?.label ?? sec.variantId, sec.color, String(sec.layers.length)];
    }),
  });

  // Table: price breakdown
  autoTable(doc, {
    startY: lastY() + 6,
    head: [['Price line', `Amount (${quote.currency})`]],
    body: [
      ...quote.lines.map((l) => [l.label, l.amount.toFixed(2)]),
      ['TOTAL', quote.total.toFixed(2)],
    ],
  });

  // ---------- One page per section: flat artwork for production ----------
  for (const def of product.sections) {
    const sec = config.sections[def.id];
    doc.addPage();
    doc.setFontSize(14).text(`${def.label} - artwork`, 14, 18);

    const w = 180;
    const h = (w * def.printArea.height) / def.printArea.width;
    doc.addImage(args.sectionImages[def.id], 'PNG', 14, 26, w, h);

    autoTable(doc, {
      startY: 26 + h + 8,
      head: [['Type', 'Content', 'Position (x, y)', 'Rotation', 'Scale']],
      body: sec.layers.map((l) => [
        l.type,
        l.type === 'text' ? `${l.text} (${l.fontFamily}, ${l.color})` : l.src,
        `${l.x.toFixed(3)}, ${l.y.toFixed(3)}`,
        l.rotation.toFixed(1),
        l.scale.toFixed(2),
      ]),
    });
  }

  return doc.output('blob');
}