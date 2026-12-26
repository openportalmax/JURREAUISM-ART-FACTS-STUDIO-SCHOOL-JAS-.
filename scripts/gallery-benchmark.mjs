// Run against the selected Cloud Preview tab; this script never launches another browser.
import { execFileSync } from 'node:child_process';

const durationMs = 4000;
const intervalMs = 500;
const sampleCount = 5;
const environment = process.argv[2];
if (!['cloud-preview', 'supported-hardware'].includes(environment)) {
  console.error('Usage: node scripts/gallery-benchmark.mjs cloud-preview|supported-hardware');
  process.exit(2);
}

async function measure(duration, interval) {
  const room = document.querySelector('#journey-room');
  const view = document.querySelector('#journey-view');
  const stage = document.querySelector('#journey-stage');
  function stageOnScreen() {
    const bounds = stage?.getBoundingClientRect();
    return Boolean(bounds && bounds.width > 0 && bounds.height > 0 && bounds.bottom > 0 && bounds.top < innerHeight);
  }
  const directions = ['look-center', 'look-left', 'look-right'];
  const controls = directions.map(id => document.getElementById(id));
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)
      || location.pathname !== '/workspace' || !room || view?.value !== 'spatial'
      || stage?.hidden || !stageOnScreen() || !controls.every(Boolean)
      || matchMedia('(prefers-reduced-motion: reduce)').matches || document.visibilityState !== 'visible') {
    throw new Error('Open the visible local workspace gallery in Spatial room view with motion enabled.');
  }
  const before = {
    viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
    room: stage.dataset.room,
    hasArtwork: !document.getElementById('journey-spatial-art').hidden,
    browser: navigator.userAgent
  };
  const prior = ['center', 'left', 'right'].indexOf(room.dataset.look);
  controls[0].click();
  await new Promise(resolve => setTimeout(resolve, interval));
  const frames = [];
  let moves = 0;
  try {
    await new Promise((resolve, reject) => {
      let frame;
      const guard = setTimeout(() => {
        cancelAnimationFrame(frame);
        reject(new Error('Animation frame sampling timed out.'));
      }, duration + 3500);
      frame = requestAnimationFrame(start => {
        frames.push(start);
        controls[1].click();
        moves += 1;
        function tick(now) {
          frames.push(now);
          const elapsed = now - start;
          if (elapsed >= duration) {
            clearTimeout(guard);
            resolve();
            return;
          }
          if (elapsed >= moves * interval && moves < duration / interval) {
            controls[(moves % 2) + 1].click();
            moves += 1;
          }
          frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
      });
    });
  } finally {
    controls[prior < 0 ? 0 : prior].click();
  }
  if (document.visibilityState !== 'visible' || !stageOnScreen() || stage.dataset.room !== before.room
      || innerWidth !== before.viewport.width || innerHeight !== before.viewport.height) {
    throw new Error('The room, viewport, or active-tab visibility changed during sampling.');
  }
  const times = frames.slice(1).map((time, index) => time - frames[index]).sort((a, b) => a - b);
  const elapsed = frames.at(-1) - frames[0];
  const round = value => Math.round(value * 100) / 100;
  return {
    ...before, moves, observedFrames: times.length, elapsedMs: round(elapsed),
    meanFps: round(times.length * 1000 / elapsed),
    p95FrameMs: round(times[Math.ceil(times.length * 0.95) - 1]),
    framesOver20ms: times.filter(frame => frame > 20).length
  };
}

try {
  const workload = `(${measure.toString()})(${durationMs}, ${intervalMs})`;
  function browserSample() {
    const stdout = execFileSync('coderabbit-agent-browser', ['--json', 'eval', workload], {
      encoding: 'utf8', timeout: 15000, maxBuffer: 64 * 1024
    });
    const result = JSON.parse(stdout);
    if (!result.success || !result.data?.result?.observedFrames) throw new Error('Cloud browser did not return a frame sample.');
    return result.data.result;
  }
  browserSample(); // Exclude one warm-up run from the recorded samples.
  const samples = Array.from({ length: sampleCount }, browserSample);
  const { viewport, room, hasArtwork, browser } = samples[0];
  if (!samples.every(sample => JSON.stringify(sample.viewport) === JSON.stringify(viewport)
      && sample.room === room && sample.hasArtwork === hasArtwork && sample.browser === browser)) {
    throw new Error('The selected scene or browser changed between samples.');
  }
  console.log(JSON.stringify({
    provenance: 'CodeRabbit JAS frame diagnostic',
    environment, capturedAt: new Date().toISOString(), method: 'requestAnimationFrame intervals during alternating CSS camera moves',
    durationMs, intervalMs, viewport, room, hasArtwork, browser,
    limitations: 'Frame callbacks are a diagnostic, not a compositor frame count or a supported-hardware sign-off.',
    samples: samples.map(({ viewport: _viewport, room: _room, hasArtwork: _art, browser: _browser, ...sample }) => sample)
  }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
