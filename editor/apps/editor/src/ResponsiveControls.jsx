import { useMemo, useCallback } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { getBlockType } from '@wordpress/blocks';
import {
  Button,
  ColorPalette,
  PanelBody,
  RangeControl,
  SelectControl,
  ToggleControl,
  __experimentalBoxControl as BoxControl,
  __experimentalUnitControl as UnitControl,
} from '@wordpress/components';
import {
  mobile as mobileIcon,
  tablet as tabletIcon,
  desktop as desktopIcon,
  stretchWide as ultrawideIcon,
  linkOff as unlinkIcon,
  rotateLeft as resetIcon,
  alignLeft,
  alignCenter,
  alignRight,
  alignJustify,
} from '@wordpress/icons';
import {
  BREAKPOINTS,
  isFieldUnlinked,
  hasFieldValue,
  isValueFilled,
  countAllOverrides,
} from '@gutenberg/editor-config';

const DEVICE_ICONS = {
  mobile: mobileIcon,
  tablet: tabletIcon,
  desktop: desktopIcon,
  ultrawide: ultrawideIcon,
};

const LENGTH_UNITS = [
  { value: 'px', label: 'px' },
  { value: 'rem', label: 'rem' },
  { value: 'em', label: 'em' },
  { value: '%', label: '%' },
  { value: 'vw', label: 'vw' },
  { value: 'vh', label: 'vh' },
];

const LINE_HEIGHT_UNITS = [
  { value: '', label: '—' },
  { value: 'px', label: 'px' },
  { value: 'em', label: 'em' },
];

const TEXT_ALIGN_OPTIONS = [
  { value: 'left', icon: alignLeft, label: 'Align left' },
  { value: 'center', icon: alignCenter, label: 'Align center' },
  { value: 'right', icon: alignRight, label: 'Align right' },
  { value: 'justify', icon: alignJustify, label: 'Justify' },
];

const FONT_WEIGHT_OPTIONS = [
  { label: 'Default', value: '' },
  { label: '300 — Light', value: '300' },
  { label: '400 — Regular', value: '400' },
  { label: '500 — Medium', value: '500' },
  { label: '600 — Semi Bold', value: '600' },
  { label: '700 — Bold', value: '700' },
  { label: '800 — Extra Bold', value: '800' },
];

const TEXT_TRANSFORM_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'None', value: 'none' },
  { label: 'Uppercase', value: 'uppercase' },
  { label: 'Lowercase', value: 'lowercase' },
  { label: 'Capitalize', value: 'capitalize' },
];

const DISPLAY_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Block', value: 'block' },
  { label: 'Inline block', value: 'inline-block' },
  { label: 'Flex', value: 'flex' },
  { label: 'Inline flex', value: 'inline-flex' },
  { label: 'Grid', value: 'grid' },
  { label: 'None', value: 'none' },
];

const FLEX_DIRECTION_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Row', value: 'row' },
  { label: 'Row reverse', value: 'row-reverse' },
  { label: 'Column', value: 'column' },
  { label: 'Column reverse', value: 'column-reverse' },
];

const FLEX_WRAP_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'No wrap', value: 'nowrap' },
  { label: 'Wrap', value: 'wrap' },
  { label: 'Wrap reverse', value: 'wrap-reverse' },
];

const JUSTIFY_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Start', value: 'flex-start' },
  { label: 'Center', value: 'center' },
  { label: 'End', value: 'flex-end' },
  { label: 'Space between', value: 'space-between' },
  { label: 'Space around', value: 'space-around' },
  { label: 'Space evenly', value: 'space-evenly' },
];

const ALIGN_ITEMS_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Stretch', value: 'stretch' },
  { label: 'Start', value: 'flex-start' },
  { label: 'Center', value: 'center' },
  { label: 'End', value: 'flex-end' },
  { label: 'Baseline', value: 'baseline' },
];

const OVERFLOW_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Visible', value: 'visible' },
  { label: 'Hidden', value: 'hidden' },
  { label: 'Auto', value: 'auto' },
  { label: 'Scroll', value: 'scroll' },
];

const BORDER_STYLE_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'None', value: 'none' },
  { label: 'Solid', value: 'solid' },
  { label: 'Dashed', value: 'dashed' },
  { label: 'Dotted', value: 'dotted' },
];

const SHADOW_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'None', value: 'none' },
  { label: 'Small', value: '0 1px 3px rgba(0, 0, 0, 0.12)' },
  { label: 'Medium', value: '0 4px 12px rgba(0, 0, 0, 0.12)' },
  { label: 'Large', value: '0 12px 32px rgba(0, 0, 0, 0.16)' },
];

const OBJECT_FIT_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Cover', value: 'cover' },
  { label: 'Contain', value: 'contain' },
  { label: 'Fill', value: 'fill' },
  { label: 'Scale down', value: 'scale-down' },
];

const GRID_PRESET_OPTIONS = [
  { label: 'Default', value: '' },
  { label: '1 column', value: 'repeat(1, minmax(0, 1fr))' },
  { label: '2 columns', value: 'repeat(2, minmax(0, 1fr))' },
  { label: '3 columns', value: 'repeat(3, minmax(0, 1fr))' },
  { label: '4 columns', value: 'repeat(4, minmax(0, 1fr))' },
  { label: '6 columns', value: 'repeat(6, minmax(0, 1fr))' },
  { label: 'Auto fit (240px)', value: 'repeat(auto-fit, minmax(240px, 1fr))' },
];

function makeResponsiveClass(clientId) {
  const short = String(clientId || Math.random().toString(36).slice(2, 10))
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 8);
  return `gb-r-${short}`;
}

function cloneValue(val) {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    return { ...val };
  }
  return val;
}

function cleanBucket(bucket) {
  const next = {};
  for (const [k, v] of Object.entries(bucket || {})) {
    if (!isValueFilled(v)) continue;
    if (typeof v === 'object' && !Array.isArray(v)) {
      const nested = {};
      for (const [nk, nv] of Object.entries(v)) {
        if (nv !== undefined && nv !== null && nv !== '') {
          nested[nk] = nv;
        }
      }
      if (Object.keys(nested).length > 0) {
        next[k] = nested;
      }
    } else {
      next[k] = v;
    }
  }
  return next;
}

function ResponsiveField({
  label,
  prop,
  responsiveStyles,
  deviceType,
  onDeviceChange,
  onSetValue,
  onToggleUnlink,
  onResetField,
  renderControl,
}) {
  const unlinked = isFieldUnlinked(responsiveStyles, prop);
  const hasValue = hasFieldValue(responsiveStyles, prop);
  const allValue = responsiveStyles?.all?.[prop];

  return (
    <div className={`gb-rf ${unlinked ? 'is-unlinked' : 'is-linked'}`}>
      <div className="gb-rf__header">
        <div className="gb-rf__title-group">
          <span className="gb-rf__label">{label}</span>
          <button
            type="button"
            className={`gb-rf__bp-toggle ${unlinked ? 'is-active' : ''}`}
            title={
              unlinked
                ? 'Unlinked — editing per breakpoint (click to link all breakpoints)'
                : 'All breakpoints — click to unlink & set per breakpoint'
            }
            aria-label={
              unlinked
                ? `Link ${label} for all breakpoints`
                : `Unlink ${label} per breakpoint`
            }
            aria-pressed={unlinked}
            onClick={() => onToggleUnlink(prop)}
          >
            <span className="gb-rf__bp-icon">
              {unlinked ? unlinkIcon : desktopIcon}
            </span>
          </button>
        </div>

        {hasValue && (
          <Button
            size="small"
            icon={resetIcon}
            label={`Reset ${label}`}
            className="gb-rf__reset"
            onClick={() => onResetField(prop)}
          />
        )}
      </div>

      {!unlinked ? (
        <div className="gb-rf__control">
          {renderControl(allValue, (val) => onSetValue('all', prop, val), 'all')}
        </div>
      ) : (
        <div className="gb-rf__bp-list">
          {BREAKPOINTS.map((bp) => {
            const isPreviewing = deviceType === bp.id;
            const bpValue = responsiveStyles?.[bp.id]?.[prop];
            return (
              <div
                key={bp.id}
                className={`gb-rf__bp-row ${isPreviewing ? 'is-previewing' : ''}`}
              >
                <button
                  type="button"
                  className="gb-rf__bp-row-head"
                  title={`Preview ${bp.label} (${bp.range})`}
                  onClick={() => onDeviceChange(bp.id)}
                >
                  <span className="gb-rf__bp-row-icon">{DEVICE_ICONS[bp.id]}</span>
                  <span className="gb-rf__bp-row-label">{bp.shortLabel}</span>
                  <span className="gb-rf__bp-row-range">{bp.range}</span>
                </button>
                <div className="gb-rf__bp-row-control">
                  {renderControl(
                    bpValue,
                    (val) => onSetValue(bp.id, prop, val),
                    bp.id
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ResponsiveControls({
  deviceType,
  onDeviceChange,
  colors,
  coreInspector,
}) {
  const selectedBlock = useSelect(
    (select) => select(blockEditorStore).getSelectedBlock(),
    []
  );
  const { updateBlockAttributes } = useDispatch(blockEditorStore);

  const blockType = useMemo(
    () => (selectedBlock ? getBlockType(selectedBlock.name) : null),
    [selectedBlock]
  );

  const responsiveStyles = selectedBlock?.attributes?.responsiveStyles || {};
  const totalOverrides = countAllOverrides(responsiveStyles);

  const commitResponsive = useCallback(
    (nextResponsive) => {
      if (!selectedBlock) return;
      const patch = { responsiveStyles: nextResponsive };
      if (
        Object.keys(nextResponsive).length > 0 &&
        !selectedBlock.attributes?.responsiveClass
      ) {
        const rClass = makeResponsiveClass(selectedBlock.clientId);
        const existingClasses = (selectedBlock.attributes?.className || '')
          .split(/\s+/)
          .filter(Boolean);
        if (!existingClasses.includes(rClass)) {
          existingClasses.push(rClass);
        }
        patch.responsiveClass = rClass;
        patch.className = existingClasses.join(' ');
      }
      updateBlockAttributes(selectedBlock.clientId, patch);
    },
    [selectedBlock, updateBlockAttributes]
  );

  const handleSetValue = useCallback(
    (scope, prop, value) => {
      if (!selectedBlock) return;
      const existing = selectedBlock.attributes?.responsiveStyles || {};
      const nextBucket = cleanBucket({
        ...(existing[scope] || {}),
        [prop]: value,
      });
      const nextResponsive = { ...existing };
      if (Object.keys(nextBucket).length > 0) {
        nextResponsive[scope] = nextBucket;
      } else {
        delete nextResponsive[scope];
      }
      commitResponsive(nextResponsive);
    },
    [selectedBlock, commitResponsive]
  );

  const handleToggleUnlink = useCallback(
    (prop) => {
      if (!selectedBlock) return;
      const existing = selectedBlock.attributes?.responsiveStyles || {};
      const currentlyUnlinked = isFieldUnlinked(existing, prop);
      const nextResponsive = { ...existing };
      const nextUnlinked = { ...(existing.unlinked || {}) };

      if (!currentlyUnlinked) {
        // Unlink: seed each breakpoint with the current shared value so there is zero visual jump
        const shared = existing.all?.[prop];
        nextUnlinked[prop] = true;
        nextResponsive.unlinked = nextUnlinked;

        if (existing.all && prop in existing.all) {
          const nextAll = { ...existing.all };
          delete nextAll[prop];
          if (Object.keys(nextAll).length > 0) {
            nextResponsive.all = nextAll;
          } else {
            delete nextResponsive.all;
          }
        }

        if (isValueFilled(shared)) {
          for (const bp of BREAKPOINTS) {
            nextResponsive[bp.id] = cleanBucket({
              ...(nextResponsive[bp.id] || {}),
              [prop]: cloneValue(shared),
            });
          }
        }
      } else {
        // Re-link: collapse back to a single value for all breakpoints
        const fallbackValue =
          existing.desktop?.[prop] ??
          existing.tablet?.[prop] ??
          existing.mobile?.[prop] ??
          existing.ultrawide?.[prop];

        delete nextUnlinked[prop];
        if (Object.keys(nextUnlinked).length > 0) {
          nextResponsive.unlinked = nextUnlinked;
        } else {
          delete nextResponsive.unlinked;
        }

        for (const bp of BREAKPOINTS) {
          if (!existing[bp.id]) continue;
          const nextBucket = { ...existing[bp.id] };
          delete nextBucket[prop];
          if (Object.keys(nextBucket).length > 0) {
            nextResponsive[bp.id] = nextBucket;
          } else {
            delete nextResponsive[bp.id];
          }
        }

        if (isValueFilled(fallbackValue)) {
          nextResponsive.all = cleanBucket({
            ...(existing.all || {}),
            [prop]: cloneValue(fallbackValue),
          });
        }
      }

      commitResponsive(nextResponsive);
    },
    [selectedBlock, commitResponsive]
  );

  const handleResetField = useCallback(
    (prop) => {
      if (!selectedBlock) return;
      const existing = selectedBlock.attributes?.responsiveStyles || {};
      const nextResponsive = { ...existing };

      for (const scope of ['all', 'mobile', 'tablet', 'desktop', 'ultrawide']) {
        if (!nextResponsive[scope]) continue;
        const nextBucket = { ...nextResponsive[scope] };
        delete nextBucket[prop];
        if (Object.keys(nextBucket).length > 0) {
          nextResponsive[scope] = nextBucket;
        } else {
          delete nextResponsive[scope];
        }
      }

      if (nextResponsive.unlinked?.[prop]) {
        const nextUnlinked = { ...nextResponsive.unlinked };
        delete nextUnlinked[prop];
        if (Object.keys(nextUnlinked).length > 0) {
          nextResponsive.unlinked = nextUnlinked;
        } else {
          delete nextResponsive.unlinked;
        }
      }

      commitResponsive(nextResponsive);
    },
    [selectedBlock, commitResponsive]
  );

  const resetAllSettings = useCallback(() => {
    if (!selectedBlock) return;
    updateBlockAttributes(selectedBlock.clientId, { responsiveStyles: {} });
  }, [selectedBlock, updateBlockAttributes]);

  if (!selectedBlock) {
    return (
      <div className="gb-resp-empty">
        <p className="gb-resp-empty__text">
          Select a block to edit its settings. Each field applies to all breakpoints by default — click the monitor icon next to any field label to unlink and configure separate values for Mobile, Tablet, Desktop, and Ultrawide.
        </p>
      </div>
    );
  }

  const fieldProps = {
    responsiveStyles,
    deviceType,
    onDeviceChange,
    onSetValue: handleSetValue,
    onToggleUnlink: handleToggleUnlink,
    onResetField: handleResetField,
  };

  const isMediaBlock =
    selectedBlock.name === 'core/image' || selectedBlock.name === 'core/cover';

  return (
    <div className="gb-resp-panel">
      <div className="gb-resp-panel__top">
        <div className="gb-resp-panel__meta">
          <strong className="gb-resp-panel__block-name">
            {blockType?.title || selectedBlock.name}
          </strong>
          {totalOverrides > 0 && (
            <Button
              size="small"
              variant="tertiary"
              isDestructive
              onClick={resetAllSettings}
            >
              Reset ({totalOverrides})
            </Button>
          )}
        </div>
        <span className="gb-resp-panel__hint">
          Default applies to all breakpoints. Click the monitor icon on any field to unlink.
        </span>
      </div>

      {/* 1. Typography */}
      <PanelBody title="Typography" initialOpen>
        <ResponsiveField
          {...fieldProps}
          label="Font size"
          prop="fontSize"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="Default"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Line height"
          prop="lineHeight"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LINE_HEIGHT_UNITS}
              value={value || ''}
              placeholder="1.65"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Letter spacing"
          prop="letterSpacing"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="0px"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Font weight"
          prop="fontWeight"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={FONT_WEIGHT_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Text transform"
          prop="textTransform"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={TEXT_TRANSFORM_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Text alignment"
          prop="textAlign"
          renderControl={(value, onChange) => (
            <div className="gb-resp-segmented">
              {TEXT_ALIGN_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  icon={opt.icon}
                  label={opt.label}
                  isPressed={value === opt.value}
                  onClick={() => onChange(value === opt.value ? '' : opt.value)}
                />
              ))}
            </div>
          )}
        />
      </PanelBody>

      {/* 2. Color */}
      <PanelBody title="Color" initialOpen={false}>
        <ResponsiveField
          {...fieldProps}
          label="Text color"
          prop="color"
          renderControl={(value, onChange) => (
            <ColorPalette
              colors={colors}
              value={value}
              onChange={(val) => onChange(val || '')}
              clearable
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Background color"
          prop="backgroundColor"
          renderControl={(value, onChange) => (
            <ColorPalette
              colors={colors}
              value={value}
              onChange={(val) => onChange(val || '')}
              clearable
            />
          )}
        />
      </PanelBody>

      {/* 3. Spacing */}
      <PanelBody title="Spacing" initialOpen>
        <ResponsiveField
          {...fieldProps}
          label="Padding"
          prop="padding"
          renderControl={(value, onChange) => (
            <BoxControl
              values={value || {}}
              units={LENGTH_UNITS}
              onChange={(val) => onChange(val)}
              allowReset
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Margin"
          prop="margin"
          renderControl={(value, onChange) => (
            <BoxControl
              values={value || {}}
              units={LENGTH_UNITS}
              onChange={(val) => onChange(val)}
              allowReset
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Block gap"
          prop="gap"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="Default"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />
      </PanelBody>

      {/* 4. Layout & Visibility */}
      <PanelBody title="Layout & Visibility" initialOpen={false}>
        <ResponsiveField
          {...fieldProps}
          label="Hide block"
          prop="hidden"
          renderControl={(value, onChange, scope) => (
            <ToggleControl
              __nextHasNoMarginBottom
              label={scope === 'all' ? 'Hide on all breakpoints' : 'Hidden'}
              checked={Boolean(value)}
              onChange={(val) => onChange(val ? true : undefined)}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Display"
          prop="display"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={DISPLAY_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Width"
          prop="width"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="auto"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Max width"
          prop="maxWidth"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="none"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Min height"
          prop="minHeight"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="0px"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Flex direction"
          prop="flexDirection"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={FLEX_DIRECTION_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Flex wrap"
          prop="flexWrap"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={FLEX_WRAP_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Justify content"
          prop="justifyContent"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={JUSTIFY_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Align items"
          prop="alignItems"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={ALIGN_ITEMS_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Grid columns"
          prop="gridTemplateColumns"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={GRID_PRESET_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Overflow"
          prop="overflow"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={OVERFLOW_OPTIONS}
              onChange={onChange}
            />
          )}
        />
      </PanelBody>

      {/* 5. Border & Effects */}
      <PanelBody title="Border & Effects" initialOpen={false}>
        <ResponsiveField
          {...fieldProps}
          label="Border width"
          prop="borderWidth"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="0px"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Border radius"
          prop="borderRadius"
          renderControl={(value, onChange) => (
            <UnitControl
              __next40pxDefaultSize
              units={LENGTH_UNITS}
              value={value || ''}
              placeholder="0px"
              onChange={(val) => onChange(val || '')}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Border style"
          prop="borderStyle"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={BORDER_STYLE_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Border color"
          prop="borderColor"
          renderControl={(value, onChange) => (
            <ColorPalette
              colors={colors}
              value={value}
              onChange={(val) => onChange(val || '')}
              clearable
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Box shadow"
          prop="boxShadow"
          renderControl={(value, onChange) => (
            <SelectControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              value={value || ''}
              options={SHADOW_OPTIONS}
              onChange={onChange}
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Opacity"
          prop="opacity"
          renderControl={(value, onChange) => (
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              min={0}
              max={1}
              step={0.05}
              value={value !== undefined ? Number(value) : 1}
              onChange={(val) => onChange(val)}
              allowReset
            />
          )}
        />
      </PanelBody>

      {/* 6. Order & Media */}
      <PanelBody title="Order & Media" initialOpen={false}>
        <ResponsiveField
          {...fieldProps}
          label="Flex order"
          prop="order"
          renderControl={(value, onChange) => (
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              min={-5}
              max={10}
              step={1}
              value={value !== undefined ? Number(value) : 0}
              onChange={(val) => onChange(val)}
              allowReset
            />
          )}
        />

        <ResponsiveField
          {...fieldProps}
          label="Z-index"
          prop="zIndex"
          renderControl={(value, onChange) => (
            <RangeControl
              __next40pxDefaultSize
              __nextHasNoMarginBottom
              min={-1}
              max={50}
              step={1}
              value={value !== undefined ? Number(value) : 0}
              onChange={(val) => onChange(val)}
              allowReset
            />
          )}
        />

        {isMediaBlock && (
          <ResponsiveField
            {...fieldProps}
            label="Object fit"
            prop="objectFit"
            renderControl={(value, onChange) => (
              <SelectControl
                __next40pxDefaultSize
                __nextHasNoMarginBottom
                value={value || ''}
                options={OBJECT_FIT_OPTIONS}
                onChange={onChange}
              />
            )}
          />
        )}
      </PanelBody>

      {coreInspector && (
        <PanelBody title="Core block settings" initialOpen={false}>
          {coreInspector}
        </PanelBody>
      )}
    </div>
  );
}
