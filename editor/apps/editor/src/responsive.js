import { addFilter } from '@wordpress/hooks';

addFilter(
  'blocks.registerBlockType',
  'gutenberg-monorepo/responsive-attributes',
  (settings) => {
    if (!settings || typeof settings !== 'object') {
      return settings;
    }
    return {
      ...settings,
      attributes: {
        ...(settings.attributes || {}),
        responsiveStyles: {
          type: 'object',
          default: {},
        },
        responsiveClass: {
          type: 'string',
          default: '',
        },
      },
    };
  }
);
