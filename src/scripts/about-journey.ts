interface Point {
  x: number;
  y: number;
}

const focalLength = 1120;
const travel = 980;
const trailSamples = Array.from({ length: 181 }, (_, index) => -0.13 + index / 180 * 1.48);
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

function enhanceJourney(journey: HTMLElement) {
  const stage = journey.querySelector<HTMLElement>('[data-journey-stage]');
  const canvas = journey.querySelector<HTMLCanvasElement>('[data-journey-route]');
  const hint = journey.querySelector('[data-journey-hint]');
  const arrow = journey.querySelector('[data-journey-arrow]');
  const status = journey.querySelector('[data-journey-status]');
  const stories = [...journey.querySelectorAll<HTMLElement>('[data-journey-story]')];
  const stops = [...journey.querySelectorAll<HTMLButtonElement>('[data-journey-stop]')];
  const context = canvas?.getContext('2d');

  if (!stage || !canvas || !context || !hint || !arrow || !status || stops.length < 2) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 44rem)');
  const stationTimes = stops.map((_, index) => index / (stops.length - 1));
  const scrollLabel = hint.textContent;
  const returnLabel = journey.dataset.returnLabel ?? scrollLabel;
  const sceneLength = () => Math.max(1, journey.offsetHeight - stage.clientHeight);
  let width = 0;
  let height = 0;
  let frame = 0;
  let current = -1;
  let previousProgress = -1;

  const trace = (points: readonly (Point | undefined)[]) => {
    context.beginPath();
    let drawing = false;
    for (const point of points) {
      if (!point) {
        drawing = false;
      } else if (drawing) {
        context.lineTo(point.x, point.y);
      } else {
        context.moveTo(point.x, point.y);
        drawing = true;
      }
    }
    context.stroke();
  };

  const updateStation = (index: number) => {
    if (current === index) return;
    if (current !== -1) status.textContent = stories[index].querySelector('h2')?.textContent ?? '';
    current = index;

    for (const [position, stop] of stops.entries()) {
      if (position === current) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
      stories[position].setAttribute('aria-hidden', String(position !== current));
    }

    const atEnd = current === stops.length - 1;
    arrow.textContent = atEnd ? '↑' : '↓';
    hint.textContent = atEnd ? returnLabel : scrollLabel;
  };

  const render = () => {
    frame = 0;
    const progress = clamp(-journey.getBoundingClientRect().top / sceneLength());
    if (progress === previousProgress) return;
    const direction = progress < previousProgress ? -1 : 1;
    previousProgress = progress;

    const routeHeight = compact.matches ? Math.max(85, height * 0.45 - 56) : Math.max(64, height - 110);
    const origin = { x: width * 0.16, y: 60 + routeHeight * 0.78 };

    // Place the trail in depth so its initial projection matches the diagonal seen at the entrance.
    const worldPoint = (time: number) => {
      const bend = Math.sin(2 * Math.PI * time);
      const x = width * (0.87 - 0.66 * time + 0.067 * bend);
      const y = 60 + routeHeight * (0.165 + 0.65 * time + 0.058 * bend);
      const z = 370 + time * travel;
      const depth = 1 + z / focalLength;
      return { x: (x - origin.x) * depth, y: (y - origin.y) * depth, z };
    };

    const start = worldPoint(0);
    const traveler = worldPoint(progress);
    const camera = {
      x: (traveler.x - start.x) * 0.78,
      y: (traveler.y - start.y) * 0.77,
      z: traveler.z - start.z,
    };

    const project = (time: number) => {
      const point = worldPoint(time);
      const depth = focalLength + point.z - camera.z;
      if (depth < focalLength * 0.25) return;
      const scale = focalLength / depth;
      return {
        x: origin.x + (point.x - camera.x) * scale,
        y: origin.y + (point.y - camera.y) * scale,
        scale,
      };
    };

    context.clearRect(0, 0, width, height);
    const pathTone = context.createLinearGradient(width * 0.11, height * 0.82, width * 0.89, height * 0.17);
    pathTone.addColorStop(0, '#8b7656');
    pathTone.addColorStop(0.56, '#b7a37d');
    pathTone.addColorStop(1, '#dfc79b');
    const trail = trailSamples.map(project);
    context.lineCap = 'round';
    context.strokeStyle = '#151311a6';
    context.lineWidth = 5;
    trace(trail);
    context.strokeStyle = pathTone;
    context.lineWidth = 1.55;
    trace(trail);

    context.strokeStyle = '#f5ddb0';
    context.lineWidth = 2.2;
    context.shadowColor = '#e2b675';
    context.shadowBlur = 10;
    trace(trailSamples.filter((time) => Math.abs(time - progress) < 0.05).map(project));

    const position = project(progress);
    const radius = compact.matches ? 8 + 10 * smooth(progress) : 10 + 16 * smooth(progress);
    if (position) {
      context.save();
      context.strokeStyle = '#ffd497';
      context.shadowBlur = 4;

      // Fixed samples keep the sparks steady as the scroll projection changes.
      const sparkCount = 10;
      for (let index = 0; index < sparkCount; index++) {
        const age = (index + 1) / sparkCount;
        const spark = project(progress - direction * age * 0.09);
        if (!spark) continue;

        const distance = Math.hypot(position.x - spark.x, position.y - spark.y) || 1;
        const tangentX = (position.x - spark.x) / distance;
        const tangentY = (position.y - spark.y) / distance;
        const spread = (index % 2 === 0 ? -1 : 1) * (5 + age * 12 + (index % 3) * 3);
        const x = spark.x - tangentY * spread;
        const y = spark.y + tangentX * spread;
        const length = 2 + 5 * (1 - age);

        context.globalAlpha = 0.15 + 0.75 * (1 - age);
        context.lineWidth = 1 + (1 - age);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x - tangentX * length - tangentY * spread * 0.2,
          y - tangentY * length + tangentX * spread * 0.2);
        context.stroke();
      }

      context.globalAlpha = 1;
      context.shadowBlur = 10 + radius / 2;
      context.fillStyle = '#fff3d8';
      context.beginPath();
      for (let index = 0; index < 10; index++) {
        const angle = index * Math.PI / 5 - Math.PI / 2;
        const tip = index % 2 === 0 ? radius : radius * 0.43;
        const x = position.x + Math.cos(angle) * tip;
        const y = position.y + Math.sin(angle) * tip;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.fill();
      context.restore();
    }
    context.shadowBlur = 0;

    for (const [index, time] of stationTimes.entries()) {
      const stop = stops[index];
      const point = project(time);
      const visible = point && point.x >= 20 && point.x <= width - 20
        && point.y >= 36 && point.y <= height - 40;

      stop.hidden = !visible;
      if (visible) {
        stop.style.setProperty('--x', `${point.x}px`);
        stop.style.setProperty('--y', `${point.y}px`);
        stop.style.setProperty('--diameter', `${clamp(17 * point.scale, 6, 14)}px`);
        stop.dataset.labelSide = point.x > width - 150 ? 'left' : 'right';
        stop.toggleAttribute('data-near-star',
          Boolean(position && Math.hypot(point.x - position.x, point.y - position.y) < 7));
      }

      const offset = progress - time;
      const distance = Math.abs(offset) * (stops.length - 1);
      const opacity = 1 - smooth(clamp((distance - 0.16) / 0.31));
      stories[index].style.setProperty('--story-opacity', String(opacity));
      stories[index].style.setProperty('--story-offset', `${-offset * 160}px`);
    }
    updateStation(Math.round(progress * (stops.length - 1)));
  };

  const scheduleRender = () => {
    const enabled = journey.classList.contains('is-interactive');
    if (enabled === reducedMotion.matches) updateMotion();
    else if (enabled && !frame) frame = requestAnimationFrame(render);
  };

  const resize = () => {
    if (reducedMotion.matches) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;

    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    previousProgress = -1;
    scheduleRender();
  };

  const updateMotion = () => {
    if (reducedMotion.matches) {
      journey.classList.remove('is-interactive');
      cancelAnimationFrame(frame);
      frame = 0;
      current = -1;
      for (const story of stories) story.removeAttribute('aria-hidden');
      status.textContent = '';
    } else {
      journey.classList.add('is-interactive');
      resize();
    }
  };

  for (const [index, stop] of stops.entries()) {
    stop.addEventListener('click', () => {
      const start = window.scrollY + journey.getBoundingClientRect().top;
      window.scrollTo({ top: start + stationTimes[index] * sceneLength(), behavior: 'smooth' });
    });
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('scroll', scheduleRender, { passive: true });
  window.addEventListener('focus', scheduleRender);
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();
}

for (const journey of document.querySelectorAll<HTMLElement>('[data-about-journey]')) {
  enhanceJourney(journey);
}
