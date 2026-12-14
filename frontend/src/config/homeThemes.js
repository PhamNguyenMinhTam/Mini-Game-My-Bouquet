export const defaultHomeTheme = 'day';

export const homeThemes = {
  day: {
    label: 'Ban ngày',
    greeting: 'Buổi sáng vui vẻ nhé, hôm nay sẽ là một ngày tuyệt vời đó!',
    palette: {
      sky: '#c8e8f3', horizon: '#dcefe7', ground: '#c5dd9e', cloud: '#fffdf5', cloudEdge: '#a8bec7',
      sun: '#ffe28a', tree: '#8ab488', treeLight: '#93bc8e', treeEdge: '#53694e',
      bush: '#bad39b', hedge: '#80a37c', smoke: '#fffdf2', chimney: '#dfb190', chimneyCap: '#f5ddad',
      wall: '#fff0cf', roof: '#da8f9f', tile: '#ba6f8f', roofLight: '#f6bdba', gable: '#f4cfa9',
      window: '#acd4e6', mullion: '#fff9e8', foundation: '#f0cfaa', brick: '#d9ad94',
      doorway: '#503f58', door: '#b796b8', doorTop: '#ddcde8', doorBase: '#caaacb',
      step: '#c4a58c', path: '#f4e6ba', grass: '#a7c77e', stem: '#607950', leaf: '#8eb76d',
      stream: '#93c8d4', ripple: '#dff5ef', bank: '#a9ca80', sparkle: '#fffef1',
    },
  },
  night: {
    label: 'Ban đêm',
    greeting: 'Mừng bạn về nhà, ngày hôm nay của bạn thế nào?',
    palette: {
      sky: '#202641', horizon: '#444568', ground: '#415d50', cloud: '#777797', cloudEdge: '#535776',
      sun: '#fff0b0', tree: '#487268', treeLight: '#568075', treeEdge: '#293f45',
      bush: '#517263', hedge: '#394f50', smoke: '#afb0cb', chimney: '#a78083', chimneyCap: '#cda4a0',
      wall: '#e1c8b3', roof: '#a26586', tile: '#844d73', roofLight: '#cd91a4', gable: '#b393ab',
      window: '#ffd68b', mullion: '#fff0b7', foundation: '#bc9ca0', brick: '#a28390',
      doorway: '#b58571', door: '#966e9e', doorTop: '#deb18f', doorBase: '#ac80aa',
      step: '#947985', path: '#b6aa8c', grass: '#6c8c69', stem: '#52745a', leaf: '#83a478',
      stream: '#3e607c', ripple: '#94b6c2', bank: '#6b896e', sparkle: '#fbdf88',
    },
  },
};

export function normalizeHomeTheme(theme) {
  return theme === 'night' ? 'night' : defaultHomeTheme;
}

export const sceneVariables = Object.fromEntries(Object.entries(homeThemes).map(([mode, {palette}]) =>
  [mode, Object.fromEntries(Object.entries(palette).map(([role, color]) => [`--scene-${role}`, color]))]));
