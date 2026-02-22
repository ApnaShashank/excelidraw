const SCENE_KEY = 'mutedraw_scene'

export function saveScene(data) {
  try {
    localStorage.setItem(SCENE_KEY, JSON.stringify(data))
  } catch (e) {
    console.warn('Failed to save scene:', e)
  }
}

export function loadScene() {
  try {
    const raw = localStorage.getItem(SCENE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    console.warn('Failed to load scene:', e)
    return null
  }
}

export function clearScene() {
  localStorage.removeItem(SCENE_KEY)
}
