import React, { createContext, useContext, useReducer, useEffect } from 'react';
import {
  initialState,
  canvasReducer,
  SET_ELEMENTS,
  ADD_ELEMENT,
  UPDATE_ELEMENT,
  DELETE_SELECTED,
  DELETE_ELEMENT,
  SET_SELECTION,
  SET_TOOL,
  TOGGLE_TOOL_LOCK,
  SET_CANVAS_STATE,
  UNDO,
  REDO,
  LOAD_SCENE,
  REORDER,
  DUPLICATE,
  COMMIT_DRAWING,
  GROUP,
  UNGROUP,
} from './canvasUtils';
import { saveScene, loadScene } from '../utils/storage';

// Note: genId is now exported from canvasUtils.js
// Import it from there: import { genId } from './canvasUtils';

const CanvasContext = createContext();

export function CanvasProvider({ children }) {
  // Load initial state from localStorage if available
  const savedScene = loadScene();
  const persistedInitialState = savedScene 
    ? { 
        ...initialState, 
        elements: savedScene.elements || [],
        canvasState: savedScene.canvasState || initialState.canvasState
      }
    : initialState;
  
  const [state, dispatch] = useReducer(canvasReducer, persistedInitialState);
  const stageRef = React.useRef(null);

  // Auto-save to localStorage whenever elements or canvas state changes
  useEffect(() => {
    const dataToSave = {
      elements: state.elements,
      canvasState: state.canvasState,
      timestamp: Date.now()
    };
    saveScene(dataToSave);
  }, [state.elements, state.canvasState]);

  const actions = {
    addElement: (el, skipHistory = false) => dispatch({ type: ADD_ELEMENT, payload: { element: el, skipHistory } }),
    updateElement: (id, updates, skipHistory) =>
      dispatch({ type: UPDATE_ELEMENT, payload: { id, updates }, skipHistory }),
    commitDrawing: (id) => dispatch({ type: COMMIT_DRAWING, payload: id }),
    deleteSelected: () => dispatch({ type: DELETE_SELECTED }),
    deleteElement: (id, skipHistory = false) => dispatch({ type: DELETE_ELEMENT, payload: id, skipHistory }),
    setSelection: (ids) => dispatch({ type: SET_SELECTION, payload: ids }),
    setTool: (tool) => dispatch({ type: SET_TOOL, payload: tool }),
    toggleToolLock: () => dispatch({ type: TOGGLE_TOOL_LOCK }),
    setCanvasState: (s) => dispatch({ type: SET_CANVAS_STATE, payload: s }),
    setElements: (els) => dispatch({ type: SET_ELEMENTS, payload: els }),
    undo: () => dispatch({ type: UNDO }),
    redo: () => dispatch({ type: REDO }),
    loadScene: (d) => dispatch({ type: LOAD_SCENE, payload: d }),
    reorder: (fromIndex, toIndex) =>
      dispatch({ type: REORDER, payload: { fromIndex, toIndex } }),
    duplicate: () => dispatch({ type: DUPLICATE }),
    group: () => dispatch({ type: GROUP }),
    ungroup: (id) => dispatch({ type: UNGROUP, payload: id }),
  };

  return (
    <CanvasContext.Provider value={{ state, actions, stageRef }}>
      {children}
    </CanvasContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCanvasStore() {
  const ctx = useContext(CanvasContext);
  if (!ctx) throw new Error('useCanvasStore must be used within CanvasProvider');
  return ctx;
}
