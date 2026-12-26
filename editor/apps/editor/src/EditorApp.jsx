import { useState, useEffect, useMemo, useRef, useCallback } from '@wordpress/element';
import {
  BlockEditorProvider,
  BlockCanvas,
  BlockInspector,
  BlockBreadcrumb,
  BlockEditorKeyboardShortcuts,
  __experimentalLibrary as Library,
  __experimentalListView as ListView,
} from '@wordpress/block-editor';
import { parse, serialize } from '@wordpress/blocks';
import {
  Button,
  DropdownMenu,
  SlotFillProvider,
  DropZoneProvider,
  Popover,
  SnackbarList,
  TextControl,
  TextareaControl,
} from '@wordpress/components';
import { InterfaceSkeleton } from '@wordpress/interface';
import { useSelect, useDispatch } from '@wordpress/data';
import { store as noticesStore } from '@wordpress/notices';
import {
  wordpress,
  plus,
  listView,
  drawerRight,
  undo as undoIcon,
  redo as redoIcon,
  close,
  code as codeIcon,
  copy as copyIcon,
  download as downloadIcon,
  upload as uploadIcon,
  mobile as mobileIcon,
  tablet as tabletIcon,
  desktop as desktopIcon,
  stretchWide as ultrawideIcon,
  check as checkIcon,
} from '@wordpress/icons';
import {
  STORAGE_KEY,
  DEFAULT_DOC,
  DEFAULT_MARKUP,
  DEFAULT_EDITOR_SETTINGS,
  CANVAS_EXTRA_CSS,
  BREAKPOINTS,
  DEFAULT_BREAKPOINT,
  getBreakpointByWidth,
  getPreviewOverrideCss,
  generateEditorResponsiveCss,
  generateExportResponsiveCss,
} from '@gutenberg/editor-config';
import ResponsiveControls from './ResponsiveControls.jsx';

const DEVICE_ICONS = {
  mobile: mobileIcon,
  tablet: tabletIcon,
  desktop: desktopIcon,
  ultrawide: ultrawideIcon,
};

import contentCss from '@wordpress/block-editor/build-style/content.css?raw';
import resetCss from '@wordpress/block-library/build-style/reset.css?raw';
import commonCss from '@wordpress/block-library/build-style/common.css?raw';
import blockStyleCss from '@wordpress/block-library/build-style/style.css?raw';
import blockEditorCss from '@wordpress/block-library/build-style/editor.css?raw';
import blockThemeCss from '@wordpress/block-library/build-style/theme.css?raw';

function loadInitialState() {
  // Host integration (Bookowl site editor): the page injects the current
  // template content + REST save target via window.__BOOKOWL_EDITOR__.
  const bridge =
    typeof window !== 'undefined' ? window.__BOOKOWL_EDITOR__ : null;
  if (bridge && typeof bridge === 'object') {
    return {
      meta: {
        ...DEFAULT_DOC,
        title: bridge.title || DEFAULT_DOC.title,
        slug: bridge.slug || DEFAULT_DOC.slug,
        excerpt: bridge.excerpt || '',
        status: bridge.status || 'Draft',
      },
      blocks: parse(typeof bridge.content === 'string' ? bridge.content : ''),
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      return {
        meta: { ...DEFAULT_DOC, ...(saved.meta || {}) },
        blocks: parse(saved.content || DEFAULT_MARKUP),
      };
    }
  } catch {
    // Fallback to default
  }
  return {
    meta: DEFAULT_DOC,
    blocks: parse(DEFAULT_MARKUP),
  };
}

function EditorNotices() {
  const notices = useSelect(
    (select) =>
      select(noticesStore)
        .getNotices()
        .filter((n) => n.type === 'snackbar'),
    []
  );
  const { removeNotice } = useDispatch(noticesStore);
  return (
    <SnackbarList
      className="editor-notices"
      notices={notices}
      onRemove={removeNotice}
    />
  );
}

export default function EditorApp() {
  const initial = useMemo(() => loadInitialState(), []);
  const [blocks, setBlocks] = useState(initial.blocks);
  const [meta, setMeta] = useState(initial.meta);
  const [savedLabel, setSavedLabel] = useState('Saved');
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [deviceType, setDeviceType] = useState(DEFAULT_BREAKPOINT);
  const [leftOpen, setLeftOpen] = useState(false);
  const [leftTab, setLeftTab] = useState('inserter');
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [inspectorTab, setInspectorTab] = useState('block');
  const [codeMode, setCodeMode] = useState(false);
  const [codeValue, setCodeValue] = useState('');
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const isUndoRedoRef = useRef(false);
  const importInputRef = useRef(null);

  const isOverlayViewport = windowWidth < 1024;
  const activeBreakpoint = useMemo(
    () => BREAKPOINTS.find((bp) => bp.id === deviceType) || BREAKPOINTS[2],
    [deviceType]
  );

  useEffect(() => {
    const onResize = () => {
      const nextWidth = window.innerWidth;
      setWindowWidth(nextWidth);
      const bp = getBreakpointByWidth(nextWidth);
      if (bp === 'mobile' || bp === 'tablet') {
        setInspectorOpen((prev) => (prev && leftOpen ? false : prev));
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [leftOpen]);

  const toggleLeftSidebar = useCallback(
    (tab) => {
      if (leftOpen && leftTab === tab) {
        setLeftOpen(false);
      } else {
        setLeftTab(tab);
        setLeftOpen(true);
        if (isOverlayViewport) {
          setInspectorOpen(false);
        }
      }
    },
    [leftOpen, leftTab, isOverlayViewport]
  );

  const toggleInspector = useCallback(() => {
    setInspectorOpen((prev) => {
      const next = !prev;
      if (next && isOverlayViewport) {
        setLeftOpen(false);
      }
      return next;
    });
  }, [isOverlayViewport]);

  const { createNotice } = useDispatch(noticesStore);

  const notify = useCallback(
    (message, status = 'success') => {
      createNotice(status, message, { type: 'snackbar', isDismissible: true });
    },
    [createNotice]
  );

  const persistToStorage = useCallback((nextBlocks, nextMeta) => {
    const bridge =
      typeof window !== 'undefined' ? window.__BOOKOWL_EDITOR__ : null;
    if (bridge && bridge.saveUrl) {
      setSavedLabel('Saving…');
      fetch(bridge.saveUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(bridge.nonce ? { 'X-WP-Nonce': bridge.nonce } : {}),
        },
        body: JSON.stringify({
          content: serialize(nextBlocks),
          title: nextMeta.title,
          status: nextMeta.status,
        }),
      })
        .then((response) => {
          setSavedLabel(response.ok ? 'Saved' : 'Unsaved');
        })
        .catch(() => {
          setSavedLabel('Unsaved');
        });
      return;
    }
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          meta: nextMeta,
          content: serialize(nextBlocks),
        })
      );
      setSavedLabel('Saved');
    } catch {
      setSavedLabel('Unsaved');
    }
  }, []);

  const handleInput = useCallback((newBlocks) => {
    setBlocks(newBlocks);
    setSavedLabel('Saving…');
  }, []);

  const handleChange = useCallback(
    (newBlocks) => {
      if (!isUndoRedoRef.current) {
        setHistory((prev) => [...prev.slice(-30), blocks]);
        setFuture([]);
      }
      isUndoRedoRef.current = false;
      setBlocks(newBlocks);
      persistToStorage(newBlocks, meta);
    },
    [blocks, meta, persistToStorage]
  );

  const updateMeta = useCallback(
    (patch) => {
      setMeta((prev) => {
        const next = { ...prev, ...patch };
        persistToStorage(blocks, next);
        return next;
      });
    },
    [blocks, persistToStorage]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prevBlocks = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [blocks, ...f]);
    isUndoRedoRef.current = true;
    setBlocks(prevBlocks);
    persistToStorage(prevBlocks, meta);
  }, [history, blocks, meta, persistToStorage]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const nextBlocks = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, blocks]);
    isUndoRedoRef.current = true;
    setBlocks(nextBlocks);
    persistToStorage(nextBlocks, meta);
  }, [future, blocks, meta, persistToStorage]);

  const toggleCodeMode = useCallback(() => {
    if (codeMode) {
      const parsed = parse(codeValue);
      handleChange(parsed);
      setCodeMode(false);
    } else {
      setCodeValue(serialize(blocks));
      setCodeMode(true);
    }
  }, [codeMode, codeValue, blocks, handleChange]);

  const handlePublish = useCallback(() => {
    const activeBlocks = codeMode ? parse(codeValue) : blocks;
    if (codeMode) {
      setBlocks(activeBlocks);
    }
    const nextMeta = { ...meta, status: 'Published' };
    setMeta(nextMeta);
    persistToStorage(activeBlocks, nextMeta);
    notify('Saved and marked Published in browser storage.');
  }, [codeMode, codeValue, blocks, meta, persistToStorage, notify]);

  const getExportMarkup = useCallback(() => {
    const markup = codeMode ? codeValue : serialize(blocks);
    const activeBlocks = codeMode ? parse(codeValue) : blocks;
    const responsiveCss = generateExportResponsiveCss(activeBlocks);
    if (!responsiveCss) return markup;
    return `<style>\n${responsiveCss}\n</style>\n\n${markup}`;
  }, [codeMode, codeValue, blocks]);

  const handleCopyMarkup = useCallback(async () => {
    const markup = getExportMarkup();
    try {
      await navigator.clipboard.writeText(markup);
      notify('Copied WordPress block markup with responsive CSS.');
    } catch {
      setCodeValue(markup);
      setCodeMode(true);
    }
  }, [getExportMarkup, notify]);

  const handleExportHtml = useCallback(() => {
    const markup = getExportMarkup();
    const blob = new Blob([markup], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(meta.slug || 'post').replace(/[^a-z0-9-_]+/gi, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported WordPress block HTML with 4-breakpoint CSS.');
  }, [getExportMarkup, meta.slug, notify]);

  const handleImportHtml = useCallback(
    (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const parsed = parse(reader.result);
          handleChange(parsed);
          setCodeMode(false);
          notify(`Imported ${parsed.length} block(s).`);
        }
      };
      reader.readAsText(file);
      event.target.value = '';
    },
    [handleChange, notify]
  );

  const handleResetSample = useCallback(() => {
    const sampleBlocks = parse(DEFAULT_MARKUP);
    setMeta(DEFAULT_DOC);
    setBlocks(sampleBlocks);
    setCodeMode(false);
    persistToStorage(sampleBlocks, DEFAULT_DOC);
    notify('Restored sample document.');
  }, [persistToStorage, notify]);

  const editorSettings = useMemo(
    () => ({
      ...DEFAULT_EDITOR_SETTINGS,
      mediaUpload: ({ filesList, onFileChange, onError }) => {
        const files = Array.from(filesList || []);
        const results = [];
        let remaining = files.length;
        if (remaining === 0) return;
        files.forEach((file) => {
          const reader = new FileReader();
          reader.onload = () => {
            results.push({
              url: String(reader.result || ''),
              alt: file.name,
              title: file.name,
              mime_type: file.type,
              type: file.type.startsWith('video/') ? 'video' : 'image',
            });
            remaining -= 1;
            if (remaining === 0) {
              onFileChange(results);
            }
          };
          reader.onerror = () => {
            remaining -= 1;
            if (onError) onError('Unable to read selected file.');
          };
          reader.readAsDataURL(file);
        });
      },
    }),
    []
  );

  const responsiveBlockCss = useMemo(
    () => generateEditorResponsiveCss(blocks, deviceType),
    [blocks, deviceType]
  );

  const canvasStyles = useMemo(
    () => [
      { css: resetCss },
      { css: commonCss },
      { css: contentCss },
      { css: blockStyleCss },
      { css: blockEditorCss },
      { css: blockThemeCss },
      { css: CANVAS_EXTRA_CSS },
      { css: getPreviewOverrideCss(deviceType) },
      { css: responsiveBlockCss },
    ],
    [deviceType, responsiveBlockCss]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleCodeMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleCodeMode]);

  const wordCount = useMemo(() => {
    const text = serialize(blocks)
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .trim();
    return text ? text.split(/\s+/).filter(Boolean).length : 0;
  }, [blocks]);

  return (
    <SlotFillProvider>
      <DropZoneProvider>
        <BlockEditorProvider
          value={blocks}
          onInput={handleInput}
          onChange={handleChange}
          settings={editorSettings}
        >
          <BlockEditorKeyboardShortcuts.Register />

          <InterfaceSkeleton
            header={
              <div className="gb-header">
                <div className="gb-header__left">
                  <div className="gb-header__wp-logo" title="WordPress Gutenberg">
                    {wordpress}
                  </div>
                  <Button
                    variant="primary"
                    icon={plus}
                    className="gb-header__inserter-btn"
                    label="Toggle block inserter"
                    isPressed={leftOpen && leftTab === 'inserter'}
                    onClick={() => toggleLeftSidebar('inserter')}
                  />
                  <Button
                    icon={undoIcon}
                    label="Undo"
                    className="gb-header__history-btn"
                    disabled={history.length === 0}
                    onClick={handleUndo}
                  />
                  <Button
                    icon={redoIcon}
                    label="Redo"
                    className="gb-header__history-btn"
                    disabled={future.length === 0}
                    onClick={handleRedo}
                  />
                  <Button
                    icon={listView}
                    label="Document Overview"
                    isPressed={leftOpen && leftTab === 'list'}
                    onClick={() => toggleLeftSidebar('list')}
                  />
                </div>

                <div className="gb-header__center">
                  <button
                    type="button"
                    className="gb-header__doc-center"
                    onClick={() => {
                      setInspectorTab('post');
                      setInspectorOpen(true);
                      if (isOverlayViewport) setLeftOpen(false);
                    }}
                  >
                    <span className="gb-header__doc-title">{meta.title || 'Untitled'}</span>
                    <span className="gb-header__doc-status">
                      {meta.status} · {savedLabel}
                    </span>
                  </button>
                </div>

                <div className="gb-header__right">
                  <DropdownMenu
                    icon={DEVICE_ICONS[deviceType]}
                    label={`View: ${activeBreakpoint.label} (${activeBreakpoint.range})`}
                    popoverProps={{ placement: 'bottom-end' }}
                    controls={BREAKPOINTS.map((bp) => ({
                      title: `${bp.label} (${bp.range})`,
                      icon: bp.id === deviceType ? checkIcon : DEVICE_ICONS[bp.id],
                      isActive: bp.id === deviceType,
                      onClick: () => setDeviceType(bp.id),
                    }))}
                  />
                  <Button
                    icon={codeIcon}
                    label={codeMode ? 'Exit code editor' : 'Code editor'}
                    className="gb-header__code-btn"
                    isPressed={codeMode}
                    onClick={toggleCodeMode}
                  />
                  <Button
                    variant="primary"
                    className="gb-header__publish-btn"
                    onClick={handlePublish}
                  >
                    {meta.status === 'Published' ? 'Update' : 'Publish'}
                  </Button>
                  <Button
                    icon={drawerRight}
                    label="Settings"
                    isPressed={inspectorOpen}
                    onClick={toggleInspector}
                  />
                </div>
              </div>
            }
            secondarySidebar={
              leftOpen && !codeMode ? (
                <div className="gb-secondary-sidebar">
                  <div className="gb-secondary-sidebar__header">
                    <div className="gb-secondary-sidebar__tabs">
                      <button
                        type="button"
                        className={`gb-secondary-sidebar__tab ${leftTab === 'inserter' ? 'is-active' : ''}`}
                        onClick={() => setLeftTab('inserter')}
                      >
                        Blocks
                      </button>
                      <button
                        type="button"
                        className={`gb-secondary-sidebar__tab ${leftTab === 'list' ? 'is-active' : ''}`}
                        onClick={() => setLeftTab('list')}
                      >
                        List View
                      </button>
                    </div>
                    <Button
                      icon={close}
                      label="Close"
                      onClick={() => setLeftOpen(false)}
                    />
                  </div>
                  <div className="gb-secondary-sidebar__body">
                    {leftTab === 'inserter' ? (
                      <Library
                        showMostUsedBlocks
                        onSelect={() => {
                          if (isOverlayViewport) setLeftOpen(false);
                        }}
                      />
                    ) : (
                      <div className="gb-secondary-sidebar__listview">
                        <ListView showBlockMovers showNestedBlocks />
                      </div>
                    )}
                  </div>
                </div>
              ) : null
            }
            content={
              codeMode ? (
                <div className="gb-code-editor">
                  <div className="gb-code-editor__header">
                    <strong>Code editor — WordPress block markup</strong>
                    <Button variant="primary" onClick={toggleCodeMode}>
                      Exit code editor
                    </Button>
                  </div>
                  <textarea
                    className="gb-code-editor__textarea"
                    value={codeValue}
                    spellCheck={false}
                    onChange={(e) => setCodeValue(e.target.value)}
                  />
                </div>
              ) : (
                <div className={`gb-canvas-wrap is-${deviceType}`} data-device={deviceType}>
                  <div className="gb-canvas-stage">
                    <div className="gb-canvas-viewport">
                      <div className="gb-title-bar">
                        <input
                          type="text"
                          className="gb-title-input"
                          placeholder="Add title"
                          value={meta.title}
                          onChange={(e) => updateMeta({ title: e.target.value })}
                        />
                      </div>
                      <BlockCanvas height="100%" styles={canvasStyles} />
                    </div>
                  </div>
                </div>
              )
            }
            sidebar={
              inspectorOpen && !codeMode ? (
                <div className="gb-sidebar">
                  <div className="gb-sidebar__tabs">
                    <div className="gb-sidebar__tab-group">
                      <button
                        type="button"
                        className={`gb-sidebar__tab ${inspectorTab === 'post' ? 'is-active' : ''}`}
                        onClick={() => setInspectorTab('post')}
                      >
                        Post
                      </button>
                      <button
                        type="button"
                        className={`gb-sidebar__tab ${inspectorTab === 'block' ? 'is-active' : ''}`}
                        onClick={() => setInspectorTab('block')}
                      >
                        Block
                      </button>
                    </div>
                    <Button
                      icon={close}
                      label="Close Settings"
                      onClick={() => setInspectorOpen(false)}
                    />
                  </div>
                  <div className="gb-sidebar__body">
                    {inspectorTab === 'block' ? (
                      <ResponsiveControls
                        deviceType={deviceType}
                        onDeviceChange={setDeviceType}
                        colors={DEFAULT_EDITOR_SETTINGS.colors}
                        coreInspector={<BlockInspector />}
                      />
                    ) : (
                      <div className="gb-post-panel">
                        <div>
                          <div className="gb-post-stat">
                            <span>Status</span>
                            <strong>{meta.status}</strong>
                          </div>
                          <div className="gb-post-stat">
                            <span>Blocks</span>
                            <strong>{blocks.length}</strong>
                          </div>
                          <div className="gb-post-stat">
                            <span>Words</span>
                            <strong>{wordCount}</strong>
                          </div>
                        </div>

                        <TextControl
                          label="Slug"
                          value={meta.slug}
                          onChange={(slug) => updateMeta({ slug })}
                        />
                        <TextareaControl
                          label="Excerpt"
                          value={meta.excerpt}
                          onChange={(excerpt) => updateMeta({ excerpt })}
                        />

                        <div className="gb-post-actions">
                          <Button variant="secondary" icon={copyIcon} onClick={handleCopyMarkup}>
                            Copy block markup
                          </Button>
                          <Button variant="secondary" icon={downloadIcon} onClick={handleExportHtml}>
                            Export .html
                          </Button>
                          <Button
                            variant="secondary"
                            icon={uploadIcon}
                            onClick={() => importInputRef.current?.click()}
                          >
                            Import .html
                          </Button>
                          <Button
                            variant="secondary"
                            isDestructive
                            onClick={handleResetSample}
                          >
                            Reset sample post
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : null
            }
            footer={<BlockBreadcrumb />}
          />

          <Popover.Slot />
          <EditorNotices />
          <input
            ref={importInputRef}
            type="file"
            accept=".html,.txt,text/html,text/plain"
            hidden
            onChange={handleImportHtml}
          />
        </BlockEditorProvider>
      </DropZoneProvider>
    </SlotFillProvider>
  );
}
