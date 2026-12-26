export function render(canvas, strokes, cursor) {
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const { points, width, color } of strokes) {
    const [x, y] = points[0];
    context.strokeStyle = context.fillStyle = color;
    context.lineWidth = width;
    context.beginPath();
    if (points.length === 1) {
      context.arc(x, y, width / 2, 0, Math.PI * 2);
      context.fill();
    } else {
      context.moveTo(x, y);
      for (const [nextX, nextY] of points.slice(1)) context.lineTo(nextX, nextY);
      context.stroke();
    }
  }
  if (cursor) {
    context.strokeStyle = '#202823';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(...cursor, 8, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = '#ffffff';
    context.beginPath();
    context.arc(...cursor, 7, 0, Math.PI * 2);
    context.stroke();
  }
}

export function setupDrawing(canvas, color, width, onChange, notify) {
  let strokes = [];
  const undone = [];
  let points = 0;
  let active;
  let position = [canvas.width / 2, canvas.height / 2];
  let keyboard = false;
  const paint = () => render(canvas, strokes, keyboard ? position : undefined);
  function newStroke(point) {
    if (strokes.length >= 300 || points >= 8000) {
      notify('The drawing limit is reached. Undo a stroke or start a new canvas.');
      return null;
    }
    const stroke = { color: color.value, width: Math.max(1, Math.min(64, Math.round(Number(width.value)) || 1)), points: [point] };
    undone.length = 0;
    strokes.push(stroke);
    points += 1;
    onChange();
    paint();
    return stroke;
  }
  const limit = (x, y) => [Math.max(0, Math.min(x, canvas.width)), Math.max(0, Math.min(y, canvas.height))];
  function fromPointer(event) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    return limit(Math.round((event.clientX - left) * canvas.width / width), Math.round((event.clientY - top) * canvas.height / height));
  }
  function extend(stroke, point) {
    if (!stroke || points >= 8000) return;
    if (stroke.points.at(-1).every((axis, index) => axis === point[index])) return;
    stroke.points.push(point);
    points += 1;
    onChange();
    paint();
  }
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || active) return;
    keyboard = false;
    const stroke = newStroke(fromPointer(event));
    if (!stroke) return;
    active = { pointerId: event.pointerId, stroke };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (active?.pointerId === event.pointerId) extend(active.stroke, fromPointer(event));
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, event => {
      if (active?.pointerId === event.pointerId) active = undefined;
    });
  }
  canvas.addEventListener('focus', () => { keyboard = true; paint(); });
  canvas.addEventListener('blur', () => { keyboard = false; paint(); });
  canvas.addEventListener('keydown', event => {
    const delta = { ArrowUp: [0, -5], ArrowDown: [0, 5], ArrowLeft: [-5, 0], ArrowRight: [5, 0] }[event.key];
    if (!Array.isArray(delta) && event.key !== ' ') return;
    event.preventDefault();
    keyboard = true;
    if (event.key === ' ') newStroke(position);
    else {
      const start = position;
      position = limit(start[0] + delta[0], start[1] + delta[1]);
      if (event.shiftKey) extend(newStroke(start), position);
    }
    paint();
  });
  paint();
  return {
    read: () => structuredClone(strokes),
    load(next) {
      active = undefined;
      undone.length = 0;
      strokes = structuredClone(next);
      points = strokes.reduce((sum, stroke) => sum + stroke.points.length, 0);
      paint();
    },
    undo() {
      const last = strokes.pop();
      if (!last) return;
      active = undefined;
      undone.push(last);
      points -= last.points.length;
      onChange();
      paint();
    },
    redo() {
      const stroke = undone.pop();
      if (!stroke) return;
      active = undefined;
      strokes.push(stroke);
      points += stroke.points.length;
      onChange();
      paint();
    },
    exportPng(scale = 1) {
      const copy = document.createElement('canvas');
      copy.width = canvas.width * scale;
      copy.height = canvas.height * scale;
      copy.getContext('2d').scale(scale, scale);
      render(copy, strokes);
      return new Promise(resolve => copy.toBlob(resolve, 'image/png'));
    }
  };
}
