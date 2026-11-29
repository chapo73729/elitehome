import { track } from '@vercel/analytics';

export function initMarketingHome(root) {
  const controller = new AbortController();
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler, { signal: controller.signal });
  };
  const canvas = root.querySelector('#scene-canvas');
  const poster = root.querySelector('#scene-poster');
  const sceneToggle = root.querySelector('#scene-toggle');
  const sceneStatus = root.querySelector('#scene-status');
  const rotationControls = root.querySelector('#rotation-controls');
  let scene;
  let dragging;

  function buildSculpture(gl) {
    const vertexCode = `#version 300 es
      in vec3 aPosition;
      in vec3 aNormal;
      uniform vec2 uAngle;
      out vec3 vNormal;
      out vec3 vPosition;
      out vec3 vLocal;
      mat3 rotate(float x, float y) {
        float cx = cos(x), sx = sin(x), cy = cos(y), sy = sin(y);
        return mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy)
             * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx);
      }
      void main() {
        mat3 orientation = rotate(uAngle.x, uAngle.y);
        float roll = .36;
        mat3 tilt = mat3(cos(roll),sin(roll),0.,-sin(roll),cos(roll),0.,0.,0.,1.);
        vPosition = tilt * orientation * aPosition;
        vNormal = tilt * orientation * aNormal;
        vLocal = aPosition;
        gl_Position = vec4(vPosition.xy * 1.78, -vPosition.z, 3.5 - vPosition.z);
      }`;
    const fragmentCode = `#version 300 es
      precision highp float;
      in vec3 vNormal;
      in vec3 vPosition;
      in vec3 vLocal;
      out vec4 outColor;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vec3(0.,0.,3.5) - vPosition);
        vec3 R = reflect(-V,N);
        float panel = pow(max(0.,dot(R,normalize(vec3(-.58,.53,.63)))),12.);
        float softbox = pow(max(0.,dot(R,normalize(vec3(-.63,-.61,.45)))),30.);
        float strip = pow(max(0.,dot(R,normalize(vec3(.84,.19,.42)))),17.);
        float rim = pow(1. - max(0.,dot(N,V)),2.3);
        float rake = .92 + .08 * sin(vLocal.z * 241. + vLocal.x * 51.);
        float bend = .55 + .45 * max(0.,vPosition.x);
        vec3 steel = vec3(.055,.062,.056) + (panel * .87 + softbox * .47 + rim * .12) * vec3(.84,.91,.96);
        vec3 acid = vec3(.59,.95,.045) * (strip * 1.22 + rim * bend * .19);
        outColor = vec4(clamp((steel + acid) * rake,0.,1.),1.);
      }`;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, vertexCode], [gl.FRAGMENT_SHADER, fragmentCode]].forEach(([type, code]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));

    const turns = 300;
    const sides = 36;
    const circle = Math.PI * 2;
    const surface = (u, v) => {
      const ridge = Math.pow((1 + Math.sin(30 * u + 1.95 * Math.sin(v) - 1.12 * Math.cos(v))) / 2, 2.7);
      const tube = .43 + .105 * ridge;
      const distance = 1.05 + tube * Math.cos(v) + .035 * Math.sin(3 * u);
      return [distance * Math.cos(u), distance * Math.sin(u), tube * .96 * Math.sin(v) + .068 * Math.cos(2 * u)];
    };
    const vertices = [];
    const indices = [];
    for (let row = 0; row <= turns; row++) {
      const u = row / turns * circle;
      for (let col = 0; col <= sides; col++) {
        const v = col / sides * circle;
        const position = surface(u, v);
        const tangentU = surface(u + .001, v).map((value, i) => value - position[i]);
        const tangentV = surface(u, v + .001).map((value, i) => value - position[i]);
        const [a, b, c] = tangentU;
        const [d, e, f] = tangentV;
        const normal = [b * f - c * e, c * d - a * f, a * e - b * d];
        const length = Math.hypot(...normal);
        vertices.push(...position, ...normal.map(value => value / length));
        if (row < turns && col < sides) {
          const start = row * (sides + 1) + col;
          const next = start + sides + 1;
          indices.push(start, next, start + 1, next, next + 1, start + 1);
        }
      }
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    for (const [name, offset] of [['aPosition', 0], ['aNormal', 12]]) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const angle = gl.getUniformLocation(program, 'uAngle');
    return { x: .51, y: -.65, draw() {
      const pixels = Math.max(1, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 1.6)));
      if (canvas.width !== pixels || canvas.height !== pixels) {
        canvas.width = pixels;
        canvas.height = pixels;
      }
      gl.viewport(0, 0, pixels, pixels);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(angle, this.x, this.y);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    } };
  }

  function showScene(active, status = '') {
    poster.hidden = active;
    canvas.hidden = !active;
    rotationControls.hidden = !active;
    sceneToggle.setAttribute('aria-pressed', String(active));
    sceneToggle.firstChild.textContent = active ? 'Fermer la 3D ' : 'Activer la 3D ';
    sceneStatus.textContent = status;
  }

  function rotateScene(x, y) {
    scene.x = (scene.x + x) % (2 * Math.PI);
    scene.y = (scene.y + y) % (2 * Math.PI);
    scene.draw();
  }

  listen(sceneToggle, 'click', () => {
    if (!canvas.hidden) {
      showScene(false);
      return;
    }
    try {
      if (!scene) {
        const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
        if (!gl || gl.isContextLost()) throw new Error('WebGL 2 indisponible');
        scene = buildSculpture(gl);
      }
      showScene(true, 'Faites glisser la sculpture ou utilisez les flèches.');
      scene.draw();
    } catch (error) {
      scene = undefined;
      showScene(false, 'La 3D est indisponible sur cet appareil.');
      console.warn(error.message);
    }
  });

  listen(canvas, 'webglcontextlost', event => {
    event.preventDefault();
    scene = undefined;
    showScene(false, 'La 3D a été interrompue. Vous pouvez la réactiver.');
  });
  listen(canvas, 'pointerdown', event => {
    if (!scene || !event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    dragging = { x: event.clientX, y: event.clientY };
  });
  listen(canvas, 'pointermove', event => {
    if (!scene || !dragging || !event.isPrimary) return;
    rotateScene((event.clientY - dragging.y) * .01, (event.clientX - dragging.x) * .01);
    dragging = { x: event.clientX, y: event.clientY };
  });
  listen(canvas, 'lostpointercapture', () => { dragging = undefined; });
  listen(canvas, 'keydown', event => {
    const offsets = { ArrowLeft: [0, -.18], ArrowRight: [0, .18], ArrowUp: [-.18, 0], ArrowDown: [.18, 0] };
    if (!scene || !Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    rotateScene(...offsets[event.key]);
  });
  rotationControls.querySelectorAll('button').forEach(button => {
    listen(button, 'click', () => rotateScene(0, Number(button.dataset.rotate) * .22));
  });
  const observer = new ResizeObserver(() => {
    if (scene && !canvas.hidden) scene.draw();
  });
  observer.observe(canvas.parentElement);

  const campaignFrame = root.querySelector('#campaign-frame');
  const formats = root.querySelectorAll('button[data-format]');
  formats.forEach(button => {
    listen(button, 'click', () => {
      campaignFrame.dataset.format = button.dataset.format;
      formats.forEach(format => format.setAttribute('aria-pressed', String(format === button)));
    });
  });

  const filters = root.querySelectorAll('button[data-filter]');
  const requests = root.querySelectorAll('.crm-rows li');
  filters.forEach(button => {
    listen(button, 'click', () => {
      const { filter } = button.dataset;
      filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      requests.forEach(row => { row.hidden = filter !== 'toutes' && filter !== row.dataset.etat; });
      const count = [...requests].filter(row => !row.hidden).length;
      root.querySelector('#crm-status').textContent = count === 1 ? '1 demande affichée' : `${count} demandes affichées`;
    });
  });

  const form = root.querySelector('#contact-form');
  const service = root.querySelector('#service-select');
  const formStatus = root.querySelector('#form-status');
  const sendButton = form.querySelector('button[type="submit"]');
  root.querySelectorAll('[data-service]').forEach(link => {
    listen(link, 'click', () => { service.value = link.dataset.service; });
  });

  listen(form, 'submit', async event => {
    event.preventDefault();
    if (sendButton.disabled) return;
    const data = new FormData(form);
    const payload = {
      name: data.get('nom').trim(),
      email: data.get('courriel').trim(),
      message: data.get('projet').trim(),
      domain: data.get('service'),
      company: data.get('company'),
    };
    if (!payload.name || !payload.message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
      formStatus.textContent = 'Vérifiez votre nom, votre adresse e-mail et votre message.';
      return;
    }

    sendButton.disabled = true;
    formStatus.textContent = 'Envoi en cours…';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (response.ok) {
        form.reset();
        formStatus.textContent = 'Votre demande a bien été envoyée.';
        track('brief_transmitted', { domain: payload.domain });
      } else {
        formStatus.textContent = 'L’envoi a échoué. Réessayez ou écrivez à info@ardlabs.eu.';
        track('brief_failed', { status: response.status });
      }
    } catch {
      if (!controller.signal.aborted) formStatus.textContent = 'L’envoi a échoué. Réessayez ou écrivez à info@ardlabs.eu.';
    } finally {
      sendButton.disabled = false;
    }
  });

  root.querySelectorAll('[data-js]').forEach(node => { node.hidden = false; });

  return () => {
    controller.abort();
    observer.disconnect();
  };
}
