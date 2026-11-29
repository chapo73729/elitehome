import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, Color, DirectionalLight,
  GridHelper, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera,
  PCFSoftShadowMap, PlaneGeometry, PMREMGenerator, Scene, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { PERGOLA_FINISHES, SCREEN_LIMIT, type PergolaConfig } from "@/lib/pergola";

export type PergolaView = "perspective" | "frontal" | "dessus";

const POST = .14;
const ROOF = 2.55;
const FRAME = .19;

export function createPergolaScene(canvas: HTMLCanvasElement, panel: HTMLElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new Scene();
  scene.background = new Color(0xdce0de);
  const room = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  const reflections = generator.fromScene(room, .035);
  scene.environment = reflections.texture;
  scene.environmentIntensity = .58;
  room.dispose();
  generator.dispose();

  const sun = new DirectionalLight(0xfff2dc, 3.25);
  sun.position.set(-4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.normalBias = .033;
  sun.shadow.bias = -.0002;
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target, new AmbientLight(0xe5eef4, .72));

  const floorGeometry = new PlaneGeometry(28, 22);
  const floorMaterial = new MeshStandardMaterial({ color: 0xbcc1bb, roughness: .92 });
  const floor = new Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.024;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new GridHelper(24, 24, 0x9ba69e, 0xa9b2ab);
  grid.position.y = -.02;
  grid.material.transparent = true;
  grid.material.opacity = .21;
  scene.add(grid);

  const frameMaterial = new MeshStandardMaterial({ roughness: .45, metalness: .68 });
  const jointMaterial = new MeshStandardMaterial({ color: 0x555a58, roughness: .59, metalness: .36 });
  const illuminated = new MeshBasicMaterial({ color: 0xffd29a });
  const fabric = new MeshStandardMaterial({ color: 0x55544c, roughness: 1, transparent: true, opacity: .64 });
  const elementGeometry = new BoxGeometry(1, 1, 1);
  const product = new Group();
  scene.add(product);

  const camera = new OrthographicCamera(-5, 5, 3, -3, .1, 50);
  let view: PergolaView = "perspective";
  let yaw = .66;
  let louvers: Group[] = [];
  let currentOpening = 32;
  let targetOpening = currentOpening;
  let animation = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function box(material: MeshStandardMaterial | MeshBasicMaterial, dimensions: [number, number, number], position: [number, number, number], parent = product) {
    const mesh = new Mesh(elementGeometry, material);
    mesh.scale.set(...dimensions);
    mesh.position.set(...position);
    mesh.castShadow = material !== illuminated;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function pose() {
    if (view === "dessus") {
      camera.position.set(0, 11, .001);
      camera.lookAt(0, 0, 0);
    } else if (view === "frontal") {
      camera.position.set(0, 2.45, 12);
      camera.lookAt(0, 1.3, 0);
    } else {
      camera.position.set(Math.sin(yaw) * 11, 6.25, Math.cos(yaw) * 11);
      camera.lookAt(0, 1.16, 0);
    }
  }

  function render() {
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = panel;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const frameHeight = Math.max(5.05, 7.75 / aspect);
    camera.top = frameHeight / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    pose();
    render();
  }

  function setBladeAngle(angle: number) {
    for (const blades of louvers) blades.rotation.x = (-Math.PI / 180) * angle;
  }

  function build(config: PergolaConfig) {
    product.clear();
    louvers = [];
    frameMaterial.color.set(PERGOLA_FINISHES[config.finish].color);

    const width = config.width / 100;
    const depth = config.depth / 100;
    const wide = config.width > SCREEN_LIMIT;
    const x = (width - POST) / 2;
    const z = (depth - POST) / 2;
    const roofBase = ROOF - FRAME;
    for (const side of [-z, z]) {
      for (const column of wide ? [-x, 0, x] : [-x, x]) {
        box(frameMaterial, [POST, roofBase, POST], [column, roofBase / 2, side]);
        box(jointMaterial, [.207, .026, .207], [column, -.004, side]);
      }
      box(frameMaterial, [width, FRAME, POST], [0, ROOF - FRAME / 2, side]);
      if (config.led) box(illuminated, [width - .32, .012, .017], [0, roofBase - .005, side * .957]);
    }
    for (const side of wide ? [-x, 0, x] : [-x, x]) {
      box(frameMaterial, [POST, FRAME, depth - POST * 2], [side, ROOF - FRAME / 2, 0]);
      if (config.led && side !== 0) box(illuminated, [.017, .012, depth - .32], [side * .958, roofBase - .005, 0]);
    }

    const divisions = Math.ceil((depth - POST * 2) / .17);
    const pitch = (depth - POST * 2) / divisions;
    const span = wide ? (width - POST * 3) / 2 : width - POST * 2;
    for (let row = 0; row < divisions; row++) {
      const blades = new Group();
      blades.position.set(0, ROOF - .073, -depth / 2 + POST + pitch * (row + .5));
      for (const centre of wide ? [-width / 4 + POST / 4, width / 4 - POST / 4] : [0]) {
        box(frameMaterial, [span, .024, pitch * .968], [centre, 0, 0], blades);
      }
      louvers.push(blades);
      product.add(blades);
    }

    if (config.screen) {
      const face = z - .04;
      box(frameMaterial, [width - POST * 2, .085, .084], [0, roofBase - .05, face]);
      box(fabric, [width - POST * 2, 1.35, .009], [0, roofBase - .75, face]);
      box(frameMaterial, [width - POST * 2, .052, .035], [0, roofBase - 1.42, face]);
    }
    setBladeAngle(currentOpening);
    render();
  }

  function animateBlades() {
    currentOpening += (targetOpening - currentOpening) * .21;
    if (Math.abs(targetOpening - currentOpening) < .3) currentOpening = targetOpening;
    setBladeAngle(currentOpening);
    render();
    animation = currentOpening === targetOpening ? 0 : requestAnimationFrame(animateBlades);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(panel);
  resize();

  return {
    build,
    setView(nextView: PergolaView) {
      view = nextView;
      pose();
      render();
    },
    rotate(delta: number) {
      view = "perspective";
      yaw = (yaw + delta) % (Math.PI * 2);
      pose();
      render();
    },
    open(angle: number) {
      targetOpening = angle;
      if (reduced.matches) {
        cancelAnimationFrame(animation);
        animation = 0;
        currentOpening = targetOpening;
        setBladeAngle(angle);
        render();
      } else if (!animation) animation = requestAnimationFrame(animateBlades);
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(animation);
      reflections.dispose();
      floorGeometry.dispose();
      elementGeometry.dispose();
      for (const material of [floorMaterial, frameMaterial, jointMaterial, illuminated, fabric, grid.material]) material.dispose();
      grid.geometry.dispose();
      renderer.dispose();
    },
  };
}
