export const STORAGE_KEY = 'wp_gutenberg_official_editor_v1';

export const DEFAULT_DOC = {
  title: 'Welcome to Gutenberg',
  slug: 'welcome-to-gutenberg',
  excerpt: 'Real WordPress Gutenberg block editor powered by official @wordpress/* packages.',
  status: 'Draft',
};

export const DEFAULT_MARKUP = `<!-- wp:heading {"level":2} -->
<h2 class="wp-block-heading">Welcome to WordPress Gutenberg</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>This editor runs directly on the official <strong>@wordpress/block-editor</strong>, <strong>@wordpress/block-library</strong>, <strong>@wordpress/blocks</strong>, <strong>@wordpress/components</strong>, and <strong>@wordpress/interface</strong> packages.</p>
<!-- /wp:paragraph -->

<!-- wp:quote -->
<blockquote class="wp-block-quote"><p>Everything in the editor — paragraphs, headings, galleries, columns, tables, quotes, buttons, and embeds — is a real WordPress Core block.</p><cite>WordPress Gutenberg</cite></blockquote>
<!-- /wp:quote -->

<!-- wp:columns -->
<div class="wp-block-columns"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph -->
<p>Click the blue <strong>+</strong> button to open the official Block Inserter, or type <code>/</code> on any empty paragraph line.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph -->
<p>Open <strong>List View</strong> to drag and reorder nested blocks, or switch to <strong>Code editor</strong> to edit raw <code>&lt;!-- wp:... --&gt;</code> markup.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://developer.wordpress.org/block-editor/" target="_blank" rel="noreferrer noopener">Block Editor Handbook</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->`;

export const DEFAULT_EDITOR_SETTINGS = {
  alignWide: true,
  hasFixedToolbar: false,
  focusMode: false,
  supportsLayout: true,
  imageDefaultSize: 'large',
  colors: [
    { name: 'Base', slug: 'base', color: '#ffffff' },
    { name: 'Contrast', slug: 'contrast', color: '#1e1e1e' },
    { name: 'Primary', slug: 'primary', color: '#3858e9' },
    { name: 'Secondary', slug: 'secondary', color: '#2145e6' },
    { name: 'Muted', slug: 'muted', color: '#f0f0f0' },
    { name: 'Warm Sand', slug: 'warm-sand', color: '#f6f3ee' },
    { name: 'Soft Blue', slug: 'soft-blue', color: '#eef2ff' },
    { name: 'Forest', slug: 'forest', color: '#007017' },
    { name: 'Crimson', slug: 'crimson', color: '#cc1818' },
    { name: 'Amber', slug: 'amber', color: '#996800' },
  ],
  fontSizes: [
    { name: 'Small', slug: 'small', size: 14 },
    { name: 'Medium', slug: 'medium', size: 16 },
    { name: 'Large', slug: 'large', size: 20 },
    { name: 'Extra Large', slug: 'x-large', size: 28 },
    { name: 'Huge', slug: 'huge', size: 38 },
  ],
};

export const BREAKPOINTS = [
  {
    id: 'mobile',
    label: 'Mobile',
    shortLabel: 'Mobile',
    range: '< 600px',
    minWidth: 0,
    maxWidth: 599,
    previewWidth: 375,
  },
  {
    id: 'tablet',
    label: 'Tablet',
    shortLabel: 'Tablet',
    range: '600px – 1023px',
    minWidth: 600,
    maxWidth: 1023,
    previewWidth: 780,
  },
  {
    id: 'desktop',
    label: 'Desktop',
    shortLabel: 'Desktop',
    range: '1024px – 1919px',
    minWidth: 1024,
    maxWidth: 1919,
    previewWidth: null,
  },
  {
    id: 'ultrawide',
    label: 'Ultrawide screen',
    shortLabel: 'Ultrawide',
    range: '≥ 1920px',
    minWidth: 1920,
    maxWidth: null,
    previewWidth: null,
  },
];

export const DEFAULT_BREAKPOINT = 'desktop';

export function getBreakpointByWidth(width) {
  if (width < 600) return 'mobile';
  if (width < 1024) return 'tablet';
  if (width < 1920) return 'desktop';
  return 'ultrawide';
}

export function getPreviewOverrideCss(deviceId) {
  if (deviceId === 'mobile') {
    return `
      body {
        padding: 12px 16px 80px;
        font-size: 15px;
        line-height: 1.6;
      }
      .editor-styles-wrapper,
      .wp-block,
      .wp-block[data-align="wide"] {
        max-width: 100%;
      }
      .wp-block-columns {
        flex-wrap: wrap;
        gap: 16px;
      }
      .wp-block-column {
        flex-basis: 100% !important;
      }
    `;
  }
  if (deviceId === 'tablet') {
    return `
      body {
        padding: 16px 28px 96px;
        font-size: 15.5px;
        line-height: 1.65;
      }
      .editor-styles-wrapper,
      .wp-block {
        max-width: 720px;
      }
      .wp-block[data-align="wide"] {
        max-width: 760px;
      }
    `;
  }
  if (deviceId === 'ultrawide') {
    return `
      body {
        padding: 28px 64px 140px;
        font-size: 17px;
        line-height: 1.7;
      }
      .editor-styles-wrapper,
      .wp-block {
        max-width: 1120px;
      }
      .wp-block[data-align="wide"] {
        max-width: 1560px;
      }
    `;
  }
  return `
    body {
      padding: 16px 32px 120px;
      font-size: 16px;
      line-height: 1.65;
    }
    .editor-styles-wrapper,
    .wp-block {
      max-width: 840px;
    }
    .wp-block[data-align="wide"] {
      max-width: 1120px;
    }
  `;
}

export const BREAKPOINT_CASCADE = {
  mobile: ['mobile', 'tablet', 'desktop'],
  tablet: ['tablet', 'desktop'],
  desktop: ['desktop'],
  ultrawide: ['ultrawide', 'desktop'],
};

export function isValueFilled(val) {
  if (val === undefined || val === null || val === '') return false;
  if (typeof val === 'object' && !Array.isArray(val)) {
    return Object.values(val).some((nested) => nested !== undefined && nested !== null && nested !== '');
  }
  return true;
}

export function isFieldUnlinked(responsiveStyles, prop) {
  if (!responsiveStyles || typeof responsiveStyles !== 'object') return false;
  if (responsiveStyles.unlinked?.[prop]) return true;
  // Backward compatibility if a saved block already stored per-breakpoint values without unlinked map
  return ['mobile', 'tablet', 'desktop', 'ultrawide'].some((bpId) =>
    isValueFilled(responsiveStyles[bpId]?.[prop])
  );
}

export function hasFieldValue(responsiveStyles, prop) {
  if (!responsiveStyles || typeof responsiveStyles !== 'object') return false;
  if (isValueFilled(responsiveStyles.all?.[prop])) return true;
  return ['mobile', 'tablet', 'desktop', 'ultrawide'].some((bpId) =>
    isValueFilled(responsiveStyles[bpId]?.[prop])
  );
}

export function hasBreakpointOverrides(responsiveStyles, breakpointId) {
  const bucket = responsiveStyles?.[breakpointId];
  if (!bucket || typeof bucket !== 'object') return false;
  return Object.values(bucket).some((val) => isValueFilled(val));
}

export function countAllOverrides(responsiveStyles) {
  if (!responsiveStyles || typeof responsiveStyles !== 'object') return 0;
  let count = 0;
  for (const key of Object.keys(responsiveStyles.all || {})) {
    if (isValueFilled(responsiveStyles.all[key])) count += 1;
  }
  for (const bp of BREAKPOINTS) {
    const bucket = responsiveStyles[bp.id];
    if (!bucket || typeof bucket !== 'object') continue;
    for (const val of Object.values(bucket)) {
      if (isValueFilled(val)) count += 1;
    }
  }
  return count;
}

export function resolveResponsiveValue(responsiveStyles, breakpointId, prop) {
  if (!isFieldUnlinked(responsiveStyles, prop)) {
    const allVal = responsiveStyles?.all?.[prop];
    return {
      value: isValueFilled(allVal) ? allVal : undefined,
      source: isValueFilled(allVal) ? 'all' : null,
      isInherited: false,
    };
  }
  const chain = BREAKPOINT_CASCADE[breakpointId] || ['desktop'];
  for (let i = 0; i < chain.length; i += 1) {
    const source = chain[i];
    const value = responsiveStyles?.[source]?.[prop];
    if (isValueFilled(value)) {
      return {
        value,
        source,
        isInherited: source !== breakpointId,
      };
    }
  }
  return { value: undefined, source: null, isInherited: false };
}

function mergeBucket(target, bucket) {
  if (!bucket || typeof bucket !== 'object') return;
  for (const [key, val] of Object.entries(bucket)) {
    if (!isValueFilled(val)) continue;
    if (typeof val === 'object' && !Array.isArray(val)) {
      const cleanNested = {};
      for (const [nk, nv] of Object.entries(val)) {
        if (nv !== undefined && nv !== null && nv !== '') {
          cleanNested[nk] = nv;
        }
      }
      if (Object.keys(cleanNested).length > 0) {
        target[key] = { ...(target[key] || {}), ...cleanNested };
      }
    } else {
      target[key] = val;
    }
  }
}

function getMergedStylesForBreakpoint(responsiveStyles, breakpointId) {
  const merged = {};
  // Linked values apply to all breakpoints first
  mergeBucket(merged, responsiveStyles?.all);
  // Then per-breakpoint values apply in cascade order for unlinked fields
  const chain = BREAKPOINT_CASCADE[breakpointId] || ['desktop'];
  for (let i = chain.length - 1; i >= 0; i -= 1) {
    mergeBucket(merged, responsiveStyles?.[chain[i]]);
  }
  return merged;
}

const DIRECT_CSS_PROPS = {
  fontSize: 'font-size',
  lineHeight: 'line-height',
  fontWeight: 'font-weight',
  letterSpacing: 'letter-spacing',
  textAlign: 'text-align',
  textTransform: 'text-transform',
  color: 'color',
  backgroundColor: 'background-color',
  gap: 'gap',
  display: 'display',
  width: 'width',
  maxWidth: 'max-width',
  minHeight: 'min-height',
  flexDirection: 'flex-direction',
  flexWrap: 'flex-wrap',
  justifyContent: 'justify-content',
  alignItems: 'align-items',
  gridTemplateColumns: 'grid-template-columns',
  overflow: 'overflow',
  borderWidth: 'border-width',
  borderStyle: 'border-style',
  borderColor: 'border-color',
  borderRadius: 'border-radius',
  boxShadow: 'box-shadow',
  opacity: 'opacity',
  zIndex: 'z-index',
  order: 'order',
  objectFit: 'object-fit',
};

const IMPORTANT_PROPS = new Set([
  'fontSize',
  'lineHeight',
  'fontWeight',
  'letterSpacing',
  'textAlign',
  'textTransform',
  'color',
  'backgroundColor',
  'padding',
  'margin',
  'gap',
  'display',
  'width',
  'maxWidth',
  'minHeight',
  'flexDirection',
  'flexWrap',
  'justifyContent',
  'alignItems',
  'gridTemplateColumns',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'borderRadius',
  'boxShadow',
  'opacity',
]);

function buildDeclarations(styles, { isEditor = false } = {}) {
  if (!styles || typeof styles !== 'object') return '';
  const decls = [];
  const bang = isEditor ? ' !important' : '';

  for (const [key, cssProp] of Object.entries(DIRECT_CSS_PROPS)) {
    const val = styles[key];
    if (val === undefined || val === null || val === '') continue;
    const suffix = isEditor && IMPORTANT_PROPS.has(key) ? ' !important' : '';
    decls.push(`${cssProp}: ${val}${suffix};`);
  }

  if (styles.padding && typeof styles.padding === 'object') {
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const val = styles.padding[side];
      if (val !== undefined && val !== null && val !== '') {
        decls.push(`padding-${side}: ${val}${bang};`);
      }
    }
  }

  if (styles.margin && typeof styles.margin === 'object') {
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const val = styles.margin[side];
      if (val !== undefined && val !== null && val !== '') {
        decls.push(`margin-${side}: ${val}${bang};`);
      }
    }
  }

  if (styles.hidden === true) {
    if (isEditor) {
      decls.push('opacity: 0.28 !important;');
      decls.push('outline: 1px dashed #949494 !important;');
      decls.push('outline-offset: 2px !important;');
    } else {
      decls.push('display: none !important;');
    }
  }

  return decls.join(' ');
}

function collectBlocks(blocks, out = []) {
  if (!Array.isArray(blocks)) return out;
  for (const block of blocks) {
    if (!block) continue;
    out.push(block);
    if (Array.isArray(block.innerBlocks) && block.innerBlocks.length > 0) {
      collectBlocks(block.innerBlocks, out);
    }
  }
  return out;
}

export function generateEditorResponsiveCss(blocks, activeDevice) {
  const allBlocks = collectBlocks(blocks);
  const rules = [];
  for (const block of allBlocks) {
    const responsive = block.attributes?.responsiveStyles;
    if (!responsive || typeof responsive !== 'object') continue;
    const merged = getMergedStylesForBreakpoint(responsive, activeDevice);
    const decls = buildDeclarations(merged, { isEditor: true });
    if (!decls) continue;
    const selector = `[data-block="${block.clientId}"]`;
    rules.push(`${selector} { ${decls} }`);
    if (merged.objectFit && (block.name === 'core/image' || block.name === 'core/cover')) {
      rules.push(`${selector} img, ${selector} video { object-fit: ${merged.objectFit} !important; width: 100%; height: 100%; }`);
    }
  }
  return rules.join('\n');
}

export function generateExportResponsiveCss(blocks) {
  const allBlocks = collectBlocks(blocks);
  const buckets = {
    all: [],
    desktop: [],
    tablet: [],
    mobile: [],
    ultrawide: [],
  };

  for (const block of allBlocks) {
    const responsive = block.attributes?.responsiveStyles;
    const rClass = block.attributes?.responsiveClass;
    if (!responsive || !rClass) continue;

    // Linked all-breakpoints values first
    if (hasBreakpointOverrides(responsive, 'all')) {
      const decls = buildDeclarations(responsive.all, { isEditor: false });
      if (decls) {
        buckets.all.push(`.${rClass} { ${decls} }`);
        if (responsive.all.objectFit && (block.name === 'core/image' || block.name === 'core/cover')) {
          buckets.all.push(`.${rClass} img, .${rClass} video { object-fit: ${responsive.all.objectFit}; }`);
        }
      }
    }

    // Per-breakpoint overrides
    for (const bpId of ['desktop', 'tablet', 'mobile', 'ultrawide']) {
      if (!hasBreakpointOverrides(responsive, bpId)) continue;
      const decls = buildDeclarations(responsive[bpId], { isEditor: false });
      if (!decls) continue;
      buckets[bpId].push(`.${rClass} { ${decls} }`);
      if (responsive[bpId].objectFit && (block.name === 'core/image' || block.name === 'core/cover')) {
        buckets[bpId].push(`.${rClass} img, .${rClass} video { object-fit: ${responsive[bpId].objectFit}; }`);
      }
    }
  }

  const sections = [];
  if (buckets.all.length > 0) {
    sections.push(buckets.all.join('\n'));
  }
  if (buckets.desktop.length > 0) {
    sections.push(`@media (min-width: 1024px) and (max-width: 1919px) {\n${buckets.desktop.join('\n')}\n}`);
  }
  if (buckets.tablet.length > 0) {
    sections.push(`@media (min-width: 600px) and (max-width: 1023px) {\n${buckets.tablet.join('\n')}\n}`);
  }
  if (buckets.mobile.length > 0) {
    sections.push(`@media (max-width: 599px) {\n${buckets.mobile.join('\n')}\n}`);
  }
  if (buckets.ultrawide.length > 0) {
    sections.push(`@media (min-width: 1920px) {\n${buckets.ultrawide.join('\n')}\n}`);
  }
  return sections.join('\n\n');
}

export const CANVAS_EXTRA_CSS = `
  body {
    margin: 0;
    padding: 16px 32px 120px;
    background: #fff;
    color: #1e1e1e;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
    font-size: 16px;
    line-height: 1.65;
  }
  .editor-styles-wrapper {
    max-width: 840px;
    margin: 0 auto;
  }
  .wp-block {
    max-width: 840px;
  }
  .wp-block[data-align="wide"] {
    max-width: 1120px;
  }
  .wp-block[data-align="full"] {
    max-width: none;
  }

  /* Mobile (< 600px) */
  @media (max-width: 599px) {
    body {
      padding: 12px 16px 80px;
      font-size: 15px;
      line-height: 1.6;
    }
    .editor-styles-wrapper,
    .wp-block,
    .wp-block[data-align="wide"] {
      max-width: 100%;
    }
    .wp-block-columns {
      flex-wrap: wrap;
      gap: 16px;
    }
    .wp-block-column {
      flex-basis: 100% !important;
    }
  }

  /* Tablet (600px - 1023px) */
  @media (min-width: 600px) and (max-width: 1023px) {
    body {
      padding: 16px 28px 96px;
      font-size: 15.5px;
    }
    .editor-styles-wrapper,
    .wp-block {
      max-width: 720px;
    }
    .wp-block[data-align="wide"] {
      max-width: 760px;
    }
  }

  /* Desktop (1024px - 1919px) */
  @media (min-width: 1024px) and (max-width: 1919px) {
    body {
      padding: 16px 32px 120px;
      font-size: 16px;
    }
    .editor-styles-wrapper,
    .wp-block {
      max-width: 840px;
    }
    .wp-block[data-align="wide"] {
      max-width: 1120px;
    }
  }

  /* Ultrawide screen (>= 1920px) */
  @media (min-width: 1920px) {
    body {
      padding: 28px 64px 140px;
      font-size: 17px;
      line-height: 1.7;
    }
    .editor-styles-wrapper,
    .wp-block {
      max-width: 1120px;
    }
    .wp-block[data-align="wide"] {
      max-width: 1560px;
    }
  }
`;
