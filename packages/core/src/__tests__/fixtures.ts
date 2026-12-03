import type { FrameDefinition } from '../scene/types';

export const testFrame: FrameDefinition = {
  id: 'test-device',
  label: { en: 'Test device', zh: '测试设备' },
  category: 'phone',
  width: 1000,
  height: 700,
  screen: { x: 100, y: 50, width: 800, height: 600, radius: 20 },
  colors: [
    {
      id: 'silver',
      label: { en: 'Silver', zh: '银色' },
      swatch: '#ccc',
      tokens: { BODY: '#ccc' },
    },
    {
      id: 'black',
      label: { en: 'Black', zh: '黑色' },
      swatch: '#111',
      tokens: { BODY: '#111' },
    },
  ],
  svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
};
