/**
 * Canvas utility functions and constants
 * Separated from useCanvasStore.jsx to comply with React Fast Refresh rules
 */

export const genId = () => Math.random().toString(36).substr(2, 9);

export const initialState = {
  elements: [],
  selectedIds: [],
  activeTool: 'selection',
  isToolLocked: false,
  canvasState: { zoom: 1, x: 0, y: 0 },
  history: { past: [], future: [] },
};

export const SET_ELEMENTS = 'SET_ELEMENTS';
export const ADD_ELEMENT = 'ADD_ELEMENT';
export const UPDATE_ELEMENT = 'UPDATE_ELEMENT';
export const DELETE_SELECTED = 'DELETE_SELECTED';
export const DELETE_ELEMENT = 'DELETE_ELEMENT';
export const SET_SELECTION = 'SET_SELECTION';
export const SET_TOOL = 'SET_TOOL';
export const TOGGLE_TOOL_LOCK = 'TOGGLE_TOOL_LOCK';
export const SET_CANVAS_STATE = 'SET_CANVAS_STATE';
export const UNDO = 'UNDO';
export const REDO = 'REDO';
export const LOAD_SCENE = 'LOAD_SCENE';
export const REORDER = 'REORDER';
export const DUPLICATE = 'DUPLICATE';
export const COMMIT_DRAWING = 'COMMIT_DRAWING';
export const GROUP = 'GROUP';
export const UNGROUP = 'UNGROUP';

export function pushHistory(state) {
  return {
    past: [...state.history.past.slice(-99), state.elements],
    future: [],
  };
}

export function canvasReducer(state, action) {
  switch (action.type) {
    case SET_ELEMENTS:
      return { ...state, elements: action.payload };

    case ADD_ELEMENT: {
      const { element, skipHistory } = action.payload;
      const newElements = [...state.elements, element];
      if (skipHistory) return { ...state, elements: newElements };
      return {
        ...state,
        elements: newElements,
        history: pushHistory(state),
      };
    }

    case COMMIT_DRAWING: {
      const elementId = action.payload;
      const previousElements = state.elements.filter(el => el.id !== elementId);
      return {
        ...state,
        history: {
          past: [...state.history.past.slice(-99), previousElements],
          future: [],
        },
      };
    }

    case UPDATE_ELEMENT: {
      const { id, updates } = action.payload;
      const newElements = state.elements.map(el =>
        el.id === id ? { ...el, ...updates } : el
      );
      if (action.skipHistory) return { ...state, elements: newElements };
      return { ...state, elements: newElements, history: pushHistory(state) };
    }

    case DELETE_SELECTED: {
      const remaining = state.elements.filter(el => !state.selectedIds.includes(el.id));
      return {
        ...state,
        elements: remaining,
        selectedIds: [],
        history: pushHistory(state),
      };
    }

    case DELETE_ELEMENT: {
      const filtered = state.elements.filter(el => el.id !== action.payload);
      const { skipHistory } = action;
      if (skipHistory) return { ...state, elements: filtered, selectedIds: state.selectedIds.filter(id => id !== action.payload) };
      return {
        ...state,
        elements: filtered,
        selectedIds: state.selectedIds.filter(id => id !== action.payload),
        history: pushHistory(state),
      };
    }

    case SET_SELECTION:
      return { ...state, selectedIds: action.payload };

    case SET_TOOL:
      return { ...state, activeTool: action.payload };

    case TOGGLE_TOOL_LOCK:
      return { ...state, isToolLocked: !state.isToolLocked };

    case SET_CANVAS_STATE:
      return { ...state, canvasState: { ...state.canvasState, ...action.payload } };

    case UNDO: {
      if (state.history.past.length === 0) return state;
      const prev = state.history.past[state.history.past.length - 1];
      return {
        ...state,
        elements: prev,
        history: {
          past: state.history.past.slice(0, -1),
          future: [state.elements, ...state.history.future],
        },
      };
    }

    case REDO: {
      if (state.history.future.length === 0) return state;
      const next = state.history.future[0];
      return {
        ...state,
        elements: next,
        history: {
          past: [...state.history.past, state.elements],
          future: state.history.future.slice(1),
        },
      };
    }

    case LOAD_SCENE:
      return {
        ...initialState,
        elements: action.payload.elements || [],
        canvasState: action.payload.canvasState || initialState.canvasState,
      };

    case REORDER: {
      const { fromIndex, toIndex } = action.payload;
      const arr = [...state.elements];
      const [moved] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, moved);
      return { ...state, elements: arr, history: pushHistory(state) };
    }

    case DUPLICATE: {
      const toDup = state.elements.filter(el => state.selectedIds.includes(el.id));
      const copies = toDup.map(el => ({
        ...el,
        id: genId(),
        x: (el.x || 0) + 20,
        y: (el.y || 0) + 20,
      }));
      const newIds = copies.map(c => c.id);
      return {
        ...state,
        elements: [...state.elements, ...copies],
        selectedIds: newIds,
        history: pushHistory(state),
      };
    }

    case GROUP: {
      const groupId = genId();
      const selectedElements = state.elements.filter(el => state.selectedIds.includes(el.id));
      if (selectedElements.length < 2) return state;
      
      // Calculate bounding box
      const minX = Math.min(...selectedElements.map(el => el.x));
      const minY = Math.min(...selectedElements.map(el => el.y));
      const maxX = Math.max(...selectedElements.map(el => el.x + (el.width || 0)));
      const maxY = Math.max(...selectedElements.map(el => el.y + (el.height || 0)));
      
      const groupElement = {
        id: groupId,
        type: 'group',
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        childIds: selectedElements.map(el => el.id),
        stroke: '#000000',
        strokeWidth: 2,
        fill: 'transparent',
        opacity: 1,
        rotation: 0,
        locked: false,
        visible: true,
      };
      
      // Mark children as grouped
      const newElements = state.elements.map(el => 
        state.selectedIds.includes(el.id) ? { ...el, parentId: groupId, locked: true } : el
      );
      
      return {
        ...state,
        elements: [...newElements, groupElement],
        selectedIds: [groupId],
        history: pushHistory(state),
      };
    }

    case UNGROUP: {
      const groupElement = state.elements.find(el => el.id === action.payload);
      if (!groupElement || groupElement.type !== 'group') return state;
      
      const childIds = groupElement.childIds || [];
      
      // Remove parentId from children and unlock them
      const newElements = state.elements
        .filter(el => el.id !== action.payload)
        .map(el => 
          childIds.includes(el.id) ? { ...el, parentId: undefined, locked: false } : el
        );
      
      return {
        ...state,
        elements: newElements,
        selectedIds: childIds,
        history: pushHistory(state),
      };
    }

    default:
      return state;
  }
}
