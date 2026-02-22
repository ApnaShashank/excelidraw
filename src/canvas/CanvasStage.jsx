import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Circle, Ellipse, Line, Arrow, Text, Image as KImage, Transformer, Group } from 'react-konva';
import useImage from 'use-image';
import { useCanvasStore } from './useCanvasStore';
import { genId } from './canvasUtils';

/* ── Image Component ── */
const UrlImage = React.memo(({ element, onSelect, onChange }) => {
  const [img] = useImage(element.dataUrl || element.url || '');
  return (
    <KImage
      image={img}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation || 0}
      opacity={element.opacity ?? 1}
      draggable={!element.locked}
      id={element.id}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={e => onChange({ x: e.target.x(), y: e.target.y() })}
      onTransformEnd={e => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);
        onChange({
          x: node.x(),
          y: node.y(),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
          rotation: node.rotation(),
        });
      }}
    />
  );
});

/* ── Shape Renderer ── */
const ShapeRenderer = React.memo(({ element, isSelected, onSelect, onChange, onDblClick }) => {
  if (element.visible === false) return null;

  const commonProps = {
    id: element.id,
    x: element.x,
    y: element.y,
    rotation: element.rotation || 0,
    opacity: element.opacity ?? 1,
    draggable: !element.locked, // Only draggable if not locked
    onClick: onSelect,
    onTap: onSelect,
    onDblClick: onDblClick,
    shadowColor: isSelected ? '#00A3FF' : null,
    shadowBlur: isSelected ? 4 : 0,
    shadowOpacity: isSelected ? 0.6 : 0,
    onDragEnd: (e) => onChange({ x: e.target.x(), y: e.target.y() }),
    onTransformEnd: (e) => {
      const node = e.target;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();
      node.scaleX(1);
      node.scaleY(1);
      onChange({
        x: node.x(),
        y: node.y(),
        width: Math.max(5, node.width() * scaleX),
        height: Math.max(5, node.height() * scaleY),
        rotation: node.rotation(),
      });
    },
  };

  // ... (rest of switch case, but needs to be inside. I will just replace the top part)
  
  switch (element.type) {
    case 'rect':
      return (
        <Rect
          {...commonProps}
          width={element.width}
          height={element.height}
          fill={element.fill === 'transparent' ? null : element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          cornerRadius={element.cornerRadius || 0}
          dash={element.strokeStyle === 'dashed' ? [10, 5] : element.strokeStyle === 'dotted' ? [2, 4] : undefined}
        />
      );
    case 'diamond':
      return (
        <Line
          {...commonProps}
          points={[
            element.width / 2, 0,
            element.width, element.height / 2,
            element.width / 2, element.height,
            0, element.height / 2
          ]}
          closed
          fill={element.fill === 'transparent' ? null : element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          dash={element.strokeStyle === 'dashed' ? [10, 5] : element.strokeStyle === 'dotted' ? [2, 4] : undefined}
        />
      );
    case 'ellipse': {
      // eslint-disable-next-line no-unused-vars
      const { x: _x, y: _y, ...ellipseProps } = commonProps;
      return (
        <Ellipse
          {...ellipseProps}
          x={element.x + element.width / 2}
          y={element.y + element.height / 2}
          radiusX={Math.abs(element.width / 2)}
          radiusY={Math.abs(element.height / 2)}
          fill={element.fill === 'transparent' ? null : element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          dash={element.strokeStyle === 'dashed' ? [10, 5] : element.strokeStyle === 'dotted' ? [2, 4] : undefined}
          onDragEnd={(e) => {
              onChange({
                  x: e.target.x() - element.width / 2,
                  y: e.target.y() - element.height / 2
              });
          }}
          onTransformEnd={(e) => {
              const node = e.target;
              const scaleX = node.scaleX();
              const scaleY = node.scaleY();
              node.scaleX(1);
              node.scaleY(1);
              
              const newWidth = Math.max(5, node.radiusX() * 2 * scaleX);
              const newHeight = Math.max(5, node.radiusY() * 2 * scaleY);
              
              onChange({
                  x: node.x() - newWidth / 2,
                  y: node.y() - newHeight / 2,
                  width: newWidth,
                  height: newHeight,
                  rotation: node.rotation(),
              });
          }}
        />
      );
    }
    case 'circle':
      return (
        <Circle
          {...commonProps}
          x={element.x + element.width / 2}
          y={element.y + element.height / 2}
          radius={Math.abs(Math.min(element.width, element.height) / 2)}
          fill={element.fill === 'transparent' ? null : element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          dash={element.strokeStyle === 'dashed' ? [10, 5] : element.strokeStyle === 'dotted' ? [2, 4] : undefined}
          onDragEnd={(e) => {
              const radius = Math.abs(Math.min(element.width, element.height) / 2);
              onChange({
                  x: e.target.x() - radius,
                  y: e.target.y() - radius
              });
          }}
          onTransformEnd={(e) => {
              const node = e.target;
              const scale = Math.max(node.scaleX(), node.scaleY());
              node.scaleX(1);
              node.scaleY(1);
              
              const newRadius = Math.max(5, node.radius() * scale);
              
              onChange({
                  x: node.x() - newRadius,
                  y: node.y() - newRadius,
                  width: newRadius * 2,
                  height: newRadius * 2,
                  rotation: node.rotation(),
              });
          }}
        />
      );
    case 'line': {
      // eslint-disable-next-line no-unused-vars
      const { x: _lx, y: _ly, width: _lw, height: _lh, ...lineProps } = commonProps;
      return (
        <Line
          {...lineProps}
          points={element.points || [0, 0, 0, 0]}
          x={0}
          y={0}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          hitStrokeWidth={20}
          dash={element.strokeStyle === 'dashed' ? [10, 5] : element.strokeStyle === 'dotted' ? [2, 4] : undefined}
        />
      );
    }
    case 'arrow': {
      // eslint-disable-next-line no-unused-vars
      const { x: _ax, y: _ay, width: _aw, height: _ah, ...arrowProps } = commonProps;
      return (
        <Arrow
          {...arrowProps}
          points={element.points || [0, 0, 0, 0]}
          x={0}
          y={0}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          fill={element.stroke}
          pointerLength={10}
          pointerWidth={10}
          hitStrokeWidth={20}
          dash={element.strokeStyle === 'dashed' ? [10, 5] : element.strokeStyle === 'dotted' ? [2, 4] : undefined}
        />
      );
    }
    case 'pencil':
      return (
        <Line
          {...commonProps}
          points={element.points}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
        />
      );
    case 'text':
      // Don't render text element if empty and not editing (no placeholder box)
      if (!element.text && !isSelected) return null;
      return (
        <Text
          {...commonProps}
          text={element.text}
          fontSize={element.fontSize}
          fontFamily={element.fontFamily}
          fill={element.fill}
          align={element.align}
          width={element.width}
        />
      );
    case 'image':
      return <UrlImage element={element} onSelect={onSelect} onChange={onChange} />;
    case 'frame':
         return (
        <Rect {...commonProps}
          width={element.width} height={element.height}
          stroke="#888" strokeWidth={1} fill="transparent"
          dash={[6, 4]}
        />
      );
    case 'embed':
      return (
        <Group {...commonProps}>
          <Rect width={element.width} height={element.height}
            stroke="#888" strokeWidth={1} fill="#f5f0e8" cornerRadius={4}
          />
          <Text text={element.url || 'Embed'} fontSize={12} fill="#888"
            width={element.width} height={element.height}
            align="center" verticalAlign="middle"
          />
        </Group>
      );
    case 'group':
      return (
        <Rect {...commonProps}
          width={element.width} height={element.height}
          stroke="#00A3FF" strokeWidth={1} fill="transparent"
          dash={[5, 5]}
        />
      );
    default:
      return null;
  }
});

/* ── Line Anchors ── */
const LineAnchors = ({ element, onChange }) => {
    if (!element || (element.type !== 'line' && element.type !== 'arrow')) return null;
    const { points } = element;
    
    // Points are now absolute coordinates (not relative to x,y)
    // Helper to handle drag of a point
    const handleDrag = (index, e) => {
        const newNodeX = e.target.x();
        const newNodeY = e.target.y();
        
        const newPoints = [...points];
        newPoints[index] = newNodeX;
        newPoints[index+1] = newNodeY;
        
        onChange({ points: newPoints });
    };

    // Get absolute positions of start and end points
    const startX = points[0] || 0;
    const startY = points[1] || 0;
    const endX = points[2] || 0;
    const endY = points[3] || 0;

    return (
        <Group>
            {/* Start Point Anchor */}
            <Circle
                x={startX}
                y={startY}
                radius={6}
                fill="#fff"
                stroke="#00A3FF"
                strokeWidth={2}
                draggable
                onDragMove={(e) => handleDrag(0, e)}
                onDragEnd={(e) => handleDrag(0, e)}
            />
            {/* End Point Anchor */}
            <Circle
                x={endX}
                y={endY}
                radius={6}
                fill="#fff"
                stroke="#00A3FF"
                strokeWidth={2}
                draggable
                onDragMove={(e) => handleDrag(2, e)}
                onDragEnd={(e) => handleDrag(2, e)}
            />
        </Group>
    );
};

export default function CanvasStage({ 
  onCursorMove, 
  syncElementAdd, 
  isCollaborating 
}) {
  const { state, actions, stageRef } = useCanvasStore();
  const { elements, selectedIds, activeTool } = state;
  const layerRef = useRef();
  const trRef = useRef();

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [selectionBox, setSelectionBox] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [textAreaStyle, setTextAreaStyle] = useState({ display: 'none' });
  const textAreaRef = useRef();
  
  // AI Assistant Chat state
  const [showAiChat, setShowAiChat] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Laser state
  const [laserPoints, setLaserPoints] = useState([]);
  // Lasso state
  const [lassoPoints, setLassoPoints] = useState([]);
  
  // Pencil Throttling
  const lastPencilUpdate = useRef(0);

  // AI Chat Handler - Using Cohere API
  const handleAiSend = async () => {
    if (!aiInput.trim() || isAiLoading) return;
    
    const userMessage = aiInput.trim();
    setAiMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setAiInput('');
    setIsAiLoading(true);
    
    try {
      const response = await fetch('https://api.cohere.ai/v1/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer R6L3HkysN17qeky32gfQ9xFeQSPZLKH6JLc9fsQp',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'command',
          prompt: `User: ${userMessage}\nAssistant:`,
          max_tokens: 150,
          temperature: 0.7,
          k: 0,
          stop_sequences: ['User:', 'Assistant:'],
          return_likelihoods: 'NONE'
        })
      });
      
      const data = await response.json();
      
      if (data.error) {
        console.error('Cohere API Error:', data.error);
        setAiMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error.message || 'API request failed'}` }]);
        return;
      }
      
      if (data.generations && data.generations[0]?.text) {
        const aiResponse = data.generations[0].text.trim();
        setAiMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
      } else {
        console.error('Invalid API response:', data);
        setAiMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not generate a response. Please try again.' }]);
      }
    } catch (error) {
      console.error('AI chat failed:', error);
      setAiMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please check your internet connection and try again.' }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  /* ── Window Resize ── */
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const handleResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update Transformer logic
  /* ── Transformer ── */
  useEffect(() => {
    if (trRef.current && stageRef.current) {
        if (editingId) {
            trRef.current.nodes([]);
            return;
        }
        const nodes = selectedIds
            .map((id) => stageRef.current.findOne('#' + id))
            .filter(Boolean)
            .filter(node => {
                // Check if corresponding element is locked
                const el = elements.find(e => e.id === node.id());
                return el && !el.locked;
            });
            
        trRef.current.nodes(nodes);
        trRef.current.getLayer().batchDraw();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds, elements, editingId]);


  /* ── Interaction Handlers ── */
  const getRelativePointerPos = () => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };
    const transform = stage.getAbsoluteTransform().copy();
    transform.invert();
    const pos = stage.getPointerPosition();
    return transform.point(pos);
  };

  const handleMouseDown = (e) => {
    // If editing text, clicking outside blurs
    if (editingId) {
        setEditingId(null);
        return;
    }

    const stage = e.target.getStage();
    const pos = getRelativePointerPos();
    const isStage = e.target === stage;

    // Laser
    if (activeTool === 'laser') {
        setIsDrawing(true);
        setLaserPoints([{ x: pos.x, y: pos.y, time: Date.now() }]);
        return;
    }
    
    // Lasso
    if (activeTool === 'lasso') {
        setIsDrawing(true);
        setLassoPoints([{ x: pos.x, y: pos.y }]);
        return;
    }

    // Selection Box (only if clicking stage)
    if (activeTool === 'selection') {
        if (isStage) {
            actions.setSelection([]);
            setSelectionBox({ x: pos.x, y: pos.y, width: 0, height: 0 });
            setIsDrawing(true);
        }
        return;
    }

    // Tools
    if (['rect', 'diamond', 'circle', 'ellipse', 'line', 'arrow', 'pencil', 'frame', 'embed', 'text'].includes(activeTool)) {
        // If clicking on an existing shape with a drawing tool, usually we might select it?
        // But Excalidraw allows drawing over shapes. So we just draw.
        // Unless it's text? No, text creates new unless double clicking existing.
        
        const id = genId();
        
        if (activeTool === 'text') {
            // Create text element with empty text, immediately start editing
            actions.addElement({
                id, type: 'text', x: pos.x, y: pos.y,
                text: '', fontSize: 24, fontFamily: 'serif',
                fill: '#000000', width: 200, height: 30, rotation: 0, opacity: 1, locked: false
            });
            actions.commitDrawing(id); 
            setEditingId(id);
            // Don't switch tool immediately, let user type first
            return;
        }

        setIsDrawing(true);
        setCurrentId(id);

        const newEl = {
            id, type: activeTool, x: pos.x, y: pos.y,
            width: 0, height: 0,
            stroke: '#000000', strokeWidth: 2, strokeStyle: 'solid',
            fill: 'transparent',
            opacity: 1, rotation: 0, locked: false, visible: true
        };

        if (activeTool === 'pencil') {
            newEl.points = [pos.x, pos.y];
            newEl.fill = undefined;
        }
        if (activeTool === 'line' || activeTool === 'arrow') {
            // Store absolute points for line - no x/y/width/height
            // Line is defined purely by two points
            newEl.points = [pos.x, pos.y, pos.x, pos.y];
            newEl.x = 0;
            newEl.y = 0;
            newEl.fill = undefined;
        }

        actions.addElement(newEl, true); // skipHistory = true
    }
  };

  const handleMouseMove = () => {
    const pos = getRelativePointerPos();

    // Track cursor for collaboration
    if (isCollaborating && onCursorMove) {
      onCursorMove(pos.x, pos.y);
    }

    if (activeTool === 'laser' && isDrawing) {
        setLaserPoints(prev => [...prev, { x: pos.x, y: pos.y, time: Date.now() }]);
        return;
    }

    if (activeTool === 'lasso' && isDrawing) {
        setLassoPoints(prev => [...prev, { x: pos.x, y: pos.y }]);
        return;
    }

    if (!isDrawing) return;

    if (selectionBox) {
        setSelectionBox(prev => ({
            ...prev,
            width: pos.x - prev.x,
            height: pos.y - prev.y
        }));
        return;
    }

    if (currentId) {
        const el = elements.find(e => e.id === currentId);
        if (!el) return;

        if (activeTool === 'pencil') {
            const now = Date.now();
            if (now - lastPencilUpdate.current > 16) { // ~60fps cap
                actions.updateElement(currentId, { points: [...el.points, pos.x, pos.y] }, true); 
                lastPencilUpdate.current = now;
            }
        } else if (activeTool === 'line' || activeTool === 'arrow') {
            // Update line end point (absolute coordinates)
            const points = [...el.points];
            points[2] = pos.x;
            points[3] = pos.y;
            actions.updateElement(currentId, { points }, true);
        } else {
            // Rect/Circle/Frame
            // Calculate normalized geometry to avoid negative width/height
            // But dragging creates negative width/height usually?
            // Konva Rect supports negative width/height.
            // But for Circle logic (radius), we need abs.
            // Let's keep it simple: width/height can be negative during draw, normalize on up?
            // Or normalize live? Normalize live is better for "Circle x/y center" logic.
            
            const dx = pos.x - el.x;
            const dy = pos.y - el.y;
            actions.updateElement(currentId, { width: dx, height: dy }, true);
        }
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    
    if (activeTool === 'laser') return;

    if (activeTool === 'lasso') {
        if (lassoPoints.length > 2) {
             const selected = elements.filter(el => {
                 if (el.locked || !el.visible) return false;
                 // Center check
                 const center = { x: el.x + el.width/2, y: el.y + el.height/2 };
                 if (isPointInPolygon(center, lassoPoints)) return true;
                 // Corners check (simplified)
                 const corners = [
                     { x: el.x, y: el.y },
                     { x: el.x + el.width, y: el.y },
                 ];
                 return corners.some(c => isPointInPolygon(c, lassoPoints));
             });
             actions.setSelection(selected.map(e => e.id));
        }
        setLassoPoints([]);
        actions.setTool('selection');
        return;
    }

    if (selectionBox) {
        // Calculate selection in proper coordinates
        const x1 = Math.min(selectionBox.x, selectionBox.x + selectionBox.width);
        const y1 = Math.min(selectionBox.y, selectionBox.y + selectionBox.height);
        const x2 = Math.max(selectionBox.x, selectionBox.x + selectionBox.width);
        const y2 = Math.max(selectionBox.y, selectionBox.y + selectionBox.height);
        
        if (Math.abs(selectionBox.width) > 5) {
            const selected = elements.filter(el => {
                const ex = el.x;
                const ey = el.y;
                return ex >= x1 && ex <= x2 && ey >= y1 && ey <= y2; 
            });
            actions.setSelection(selected.map(e => e.id));
        }
        setSelectionBox(null);
    }

    if (currentId) {
        const el = elements.find(e => e.id === currentId);
        if (el) {
             const isPencil = el.type === 'pencil';
             const isLine = el.type === 'line' || el.type === 'arrow';
             
             // Normalize Rect/Circle (handled negatives)
             if (!isPencil && !isLine) {
                 const x = el.width < 0 ? el.x + el.width : el.x;
                 const y = el.height < 0 ? el.y + el.height : el.y;
                 const width = Math.abs(el.width);
                 const height = Math.abs(el.height);
                 actions.updateElement(currentId, { x, y, width, height }, true);
             }

             const hasSize = Math.abs(el.width) > 5 || Math.abs(el.height) > 5;
             const hasPoints = isPencil ? el.points.length > 2 : (isLine ? (Math.abs(el.points[2]) > 5 || Math.abs(el.points[3]) > 5) : true);
             
             if (hasSize || hasPoints) {
                 actions.commitDrawing(currentId);
                 // Sync to collaboration server
                 if (isCollaborating && syncElementAdd) {
                   syncElementAdd(el);
                 }
             } else {
                 actions.deleteElement(currentId, true);
             }
        }

        setCurrentId(null);
        if (activeTool !== 'pencil' && !state.isToolLocked) {
            actions.setTool('selection');
        }
    }
  };

  // Laser Fade Effect
  useEffect(() => {
    let anim;
    if (laserPoints.length > 0) {
        anim = requestAnimationFrame(() => {
            const now = Date.now();
            setLaserPoints(prev => prev.filter(p => now - p.time < 1000)); // 1s tail
        });
    }
    return () => cancelAnimationFrame(anim);
  }, [laserPoints]);

  /* ── Zoom/Pan ── */
  /* ── Zoom/Pan ── */
  const handleWheel = (e) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    
    // Zoom (Ctrl + Scroll)
    if (e.evt.ctrlKey) {
        const oldScale = stage.scaleX();
        const pointer = stage.getPointerPosition();
        
        const scaleBy = 1.05;
        const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
        const clampedScale = Math.max(0.2, Math.min(4, newScale));
        
        const mousePointTo = {
            x: (pointer.x - stage.x()) / oldScale,
            y: (pointer.y - stage.y()) / oldScale,
        };
        
        const newPos = {
            x: pointer.x - mousePointTo.x * clampedScale,
            y: pointer.y - mousePointTo.y * clampedScale,
        };
        
        stage.scale({ x: clampedScale, y: clampedScale });
        stage.position(newPos);
        actions.setCanvasState({ zoom: clampedScale, x: newPos.x, y: newPos.y });
    } 
    // Pan (Scroll)
    else {
        const dx = e.evt.shiftKey ? -e.evt.deltaY : -e.evt.deltaX;
        const dy = e.evt.shiftKey ? 0 : -e.evt.deltaY;
        
        const newPos = {
            x: stage.x() + dx,
            y: stage.y() + dy,
        };
        
        stage.position(newPos);
        actions.setCanvasState({ zoom: stage.scaleX(), x: newPos.x, y: newPos.y });
    }
  };

  /* ── Text Editor Style ── */
  useEffect(() => {
    if (!editingId || !stageRef.current) {
      setTextAreaStyle({ display: 'none' });
      return;
    }
    const el = elements.find(e => e.id === editingId);
    if (!el) {
      setTextAreaStyle({ display: 'none' });
      return;
    }
    
    const node = stageRef.current.findOne('#' + editingId);
    if (!node) {
      setTextAreaStyle({ display: 'none' });
      return;
    }
    
    const tr = node.getAbsoluteTransform();
    const pos = tr.point({ x: 0, y: 0 });
    const scale = stageRef.current.scaleX();
    
    setTextAreaStyle({
        position: 'absolute',
        top: pos.y - 2,
        left: pos.x - 2,
        minWidth: Math.max(50, el.width * scale),
        width: 'auto',
        fontSize: el.fontSize * scale,
        fontFamily: el.fontFamily,
        color: el.fill,
        background: 'transparent',
        border: 'none',
        transformOrigin: 'top left',
        zIndex: 100,
        outline: 'none',
        resize: 'none',
        overflow: 'hidden',
        padding: '2px 4px',
        margin: 0,
        lineHeight: 1.2,
        whiteSpace: 'pre',
        overflowWrap: 'normal',
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId, elements]);

  /* ── Cursor Logic ── */
  const getCursor = () => {
      if (activeTool === 'hand') return 'grab';
      if (activeTool === 'text') return 'text';
      if (activeTool === 'selection') return 'default';
      if (activeTool === 'laser') return 'none';
      return 'crosshair';
  };

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#e8ddcf', cursor: getCursor() }}>
      <Stage
        ref={stageRef}
        width={size.w}
        height={size.h}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        draggable={activeTool === 'hand'}
        onDragEnd={e => {
            if (e.target === stageRef.current) {
                actions.setCanvasState({ x: e.target.x(), y: e.target.y() });
            }
        }}
      >
        <Layer ref={layerRef}>
          {elements.map((el) => (
            <ShapeRenderer
              key={el.id}
              element={el}
              isSelected={selectedIds.includes(el.id)}
              onSelect={(e) => {
                  if (activeTool === 'selection') {
                      e.cancelBubble = true;
                      if (e.evt.shiftKey) {
                          const ids = selectedIds.includes(el.id) 
                            ? selectedIds.filter(i => i !== el.id) 
                            : [...selectedIds, el.id];
                          actions.setSelection(ids);
                      } else {
                          actions.setSelection([el.id]);
                      }
                  }
              }}
              onChange={(attrs) => actions.updateElement(el.id, attrs)}
              onDblClick={() => {
                  if (el.type === 'text') setEditingId(el.id);
              }}
            />
          ))}

          {/* Selection Box */}
          {selectionBox && (
              <Rect
                 x={selectionBox.x}
                 y={selectionBox.y}
                 width={selectionBox.width}
                 height={selectionBox.height}
                 fill="rgba(0, 0, 255, 0.1)"
                 stroke="rgba(0, 0, 255, 0.5)"
                 strokeWidth={1}
              />
          )}

          {/* Lasso Path */}
          {activeTool === 'lasso' && lassoPoints.length > 0 && (
             <Line
                points={lassoPoints.flatMap(p => [p.x, p.y])}
                stroke="#000"
                strokeWidth={1}
                dash={[5, 5]}
                fill="rgba(0, 0, 255, 0.1)"
                closed
             />
          )}

          {/* Laser Trail */}
          {laserPoints.length > 0 && (
              <Group>
                 <Line
                    points={laserPoints.flatMap(p => [p.x, p.y])}
                    stroke="#ff0000"
                    strokeWidth={4}
                    lineCap="round"
                    lineJoin="round"
                    opacity={0.6}
                    shadowColor="#ff0000"
                    shadowBlur={10}
                 />
                 <Circle
                    x={laserPoints[laserPoints.length-1]?.x}
                    y={laserPoints[laserPoints.length-1]?.y}
                    radius={6}
                    fill="#ff0000"
                    shadowColor="#ff0000"
                    shadowBlur={15}
                 />
              </Group>
          )}

          <Transformer ref={trRef}
             borderStroke="#000"
             anchorStroke="#000"
             anchorFill="#fff"
             anchorSize={8}
             anchorCornerRadius={2}
          />
          
          {selectedIds.length === 1 && (
             <LineAnchors 
                element={elements.find(e => e.id === selectedIds[0])}
                onChange={(attrs) => actions.updateElement(selectedIds[0], attrs)}
             />
          )}
        </Layer>
      </Stage>
      
      {editingId && elements.find(e => e.id === editingId) && textAreaStyle.display !== 'none' && (
        <>
          <textarea
             ref={textAreaRef}
             value={elements.find(e => e.id === editingId).text}
             onChange={(e) => actions.updateElement(editingId, { text: e.target.value }, true)}
             onBlur={() => {
               setEditingId(null);
               if (activeTool === 'text') {
                 actions.setTool('selection');
               }
             }}
             onKeyDown={(e) => {
               if (e.key === 'Escape') {
                 setEditingId(null);
                 if (activeTool === 'text') {
                   actions.setTool('selection');
                 }
               }
             }}
             autoFocus
             placeholder="Type..."
             style={textAreaStyle}
          />
        </>
      )}

      {/* AI Chat Toggle Button */}
      <div className="ai-chat-container">
        <button
          className={`ai-chat-toggle ${showAiChat ? 'active' : ''}`}
          onClick={() => setShowAiChat(!showAiChat)}
          title="AI Assistant"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2C6.48 2 2 6.48 2 12c0 5.52 4.48 10 10 10s10-4.48 10-10c0-5.52-4.48-10-10-10zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          AI
        </button>

        {/* AI Chat Panel */}
        {showAiChat && (
          <div className="ai-chat-panel">
            <div className="ai-chat-header">
              <h3>AI Assistant</h3>
              <button className="ai-chat-close" onClick={() => setShowAiChat(false)}>×</button>
            </div>
            <div className="ai-chat-messages">
              {aiMessages.length === 0 && (
                <div className="ai-chat-empty">
                  Ask me anything! I can help you with ideas, text, or explanations.
                </div>
              )}
              {aiMessages.map((msg, idx) => (
                <div key={idx} className={`ai-chat-message ${msg.role}`}>
                  <div className="ai-chat-bubble">{msg.content}</div>
                </div>
              ))}
              {isAiLoading && (
                <div className="ai-chat-message assistant">
                  <div className="ai-chat-bubble loading">
                    <span className="dot">.</span><span className="dot">.</span><span className="dot">.</span>
                  </div>
                </div>
              )}
            </div>
            <div className="ai-chat-input-area">
              <input
                type="text"
                className="ai-chat-input"
                placeholder="Type your message..."
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAiSend();
                  }
                }}
              />
              <button 
                className="ai-chat-send"
                onClick={handleAiSend}
                disabled={isAiLoading || !aiInput.trim()}
              >
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function isPointInPolygon(p, polygon) {
    if (polygon.length < 3) return false;
    let isInside = false;
    let minX = polygon[0].x, maxX = polygon[0].x;
    let minY = polygon[0].y, maxY = polygon[0].y;
    for (let n = 1; n < polygon.length; n++) {
        const q = polygon[n];
        minX = Math.min(q.x, minX);
        maxX = Math.max(q.x, maxX);
        minY = Math.min(q.y, minY);
        maxY = Math.max(q.y, maxY);
    }

    if (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY) {
        return false;
    }

    let i = 0, j = polygon.length - 1;
    for (i, j; i < polygon.length; j = i++) {
        if ( (polygon[i].y > p.y) !== (polygon[j].y > p.y) &&
                p.x < (polygon[j].x - polygon[i].x) * (p.y - polygon[i].y) / (polygon[j].y - polygon[i].y) + polygon[i].x ) {
            isInside = !isInside;
        }
    }
    return isInside;
}
