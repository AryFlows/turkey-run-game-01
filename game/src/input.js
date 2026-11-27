// Turkey Trot — keyboard, mouse and touch input.
// One job: turn raw device events into the game's verbs (jump, duck, confirm,
// pause, mute) with edge detection, so gameplay code never touches events.
// The game polls consume() once per frame; a press is reported exactly once.
export function createInput(canvas) {
  const edges = new Set();
  let duckHeld = false;
  let scripted = null;

  function press(name) {
    edges.add(name);
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      event.preventDefault();
      press('jump');
      press('confirm');
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      event.preventDefault();
      duckHeld = true;
    } else if (event.code === 'Enter') {
      press('confirm');
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      press('pause');
    } else if (event.code === 'KeyM') {
      press('mute');
    } else if (event.code === 'KeyR') {
      press('restart');
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') duckHeld = false;
  }

  function onPointer(event) {
    event.preventDefault();
    press('jump');
    press('confirm');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onPointer);
  canvas.addEventListener('touchstart', onPointer, { passive: false });

  return {
    // True once for the frame after the press, then cleared.
    consume(name) {
      if (scripted && scripted.consume(name)) return true;
      if (edges.has(name)) {
        edges.delete(name);
        return true;
      }
      return false;
    },
    duck() {
      if (scripted) return scripted.duck();
      return duckHeld;
    },
    setScriptedDuck(value) {
      if (scripted) scripted.setDuck(value);
    },
    // Feed canned presses from the screenshot stager. Each entry is a verb
    // name; the queue is drained one verb per consume() call.
    setScripted(queue) {
      const items = [...queue];
      let ducking = false;
      scripted = {
        consume(name) {
          if (name === 'duck') return false;
          const at = items.indexOf(name);
          if (at === -1) return false;
          items.splice(at, 1);
          return true;
        },
        duck() {
          return ducking;
        },
        setDuck(value) {
          ducking = value;
        },
      };
    },
    clearScripted() {
      scripted = null;
    },
    // Drop stale edges (used when the game changes state).
    flush() {
      edges.clear();
    },
  };
}
