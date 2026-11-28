// Gobble Dash — keyboard and mouse input, nothing else.
// Arrow keys / A,D steer, Space / Up / click jumps, Down / S ducks
// and hides, R restarts, M mutes. Buttons are hit-tested here too.
export function createInput(canvas, handlers) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered keys, consumed once per frame
  let pointer = { x: 0, y: 0, down: false };
  let pointerJump = false; // a click on the field queues a jump

  function codeOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
    if (e.code === 'KeyM') handlers.onMute();
    if (e.code === 'KeyR') handlers.onRestartKey();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointer = { ...canvasPos(e), down: true };
    pointerJump = true;
    handlers.onPointerDown(pointer.x, pointer.y);
  });
  canvas.addEventListener('pointerup', () => {
    pointer.down = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e);
    pointer.x = p.x;
    pointer.y = p.y;
  });

  return {
    // Held keys, read every frame.
    get left() {
      return keys.has('ArrowLeft') || keys.has('KeyA');
    },
    get right() {
      return keys.has('ArrowRight') || keys.has('KeyD');
    },
    get duck() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    // Was jump pressed since the last frame? Consumes the press.
    consumeJump() {
      const hit = pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW');
      if (hit) {
        pressed.delete('Space');
        pressed.delete('ArrowUp');
        pressed.delete('KeyW');
      }
      return hit;
    },
    consumePointerJump() {
      // A click on the play field (not on a button) is a jump; the
      // handler reports whether a button took the click instead.
      const hit = pointerJump;
      pointerJump = false;
      return hit;
    },
    get pointer() {
      return pointer;
    },
    endFrame() {
      pressed.clear();
    },
  };
}
