import { createRoot } from '@wordpress/element';
import domReady from '@wordpress/dom-ready';
import { registerCoreBlocks } from '@wordpress/block-library';
import '@wordpress/format-library';

// Official WordPress Gutenberg stylesheets
import '@wordpress/components/build-style/style.css';
import '@wordpress/block-editor/build-style/style.css';
import '@wordpress/block-editor/build-style/content.css';
import '@wordpress/block-library/build-style/reset.css';
import '@wordpress/block-library/build-style/common.css';
import '@wordpress/block-library/build-style/style.css';
import '@wordpress/block-library/build-style/editor.css';
import '@wordpress/block-library/build-style/theme.css';
import '@wordpress/interface/build-style/style.css';

import './editor-shell.css';
import './responsive.js';
import EditorApp from './EditorApp.jsx';

domReady(() => {
  registerCoreBlocks();
  const container = document.getElementById('root');
  if (container) {
    createRoot(container).render(<EditorApp />);
  }
});
