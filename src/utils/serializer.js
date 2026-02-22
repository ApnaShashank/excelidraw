const STORAGE_KEY = 'mutedraw_scene_v2';

export const serializeScene = (elements, canvasState) => {
  return JSON.stringify({ version: 2, timestamp: Date.now(), elements, canvasState }, null, 2);
};

export const deserializeScene = (json) => {
  try {
    const data = JSON.parse(json);
    if (!data.elements) return null;
    return data;
  } catch { return null; }
};

export const saveToStorage = (elements, canvasState) => {
  try { localStorage.setItem(STORAGE_KEY, serializeScene(elements, canvasState)); }
  catch { /* Ignore storage errors (e.g., quota exceeded) */ }
};

export const loadFromStorage = () => {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    return json ? deserializeScene(json) : null;
  } catch { return null; }
};

export const clearStorage = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const exportToImage = (stageRef) => {
  if (!stageRef?.current) return;
  const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
  const link = document.createElement('a');
  link.download = `canvas-export-${Date.now()}.png`;
  link.href = uri;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
