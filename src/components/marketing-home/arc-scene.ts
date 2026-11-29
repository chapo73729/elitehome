import {
  AmbientLight, BufferGeometry, CylinderGeometry, DirectionalLight, EdgesGeometry,
  ExtrudeGeometry, Group, LineBasicMaterial, LineSegments, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, PointLight,
  Scene, Shape, TubeGeometry, CatmullRomCurve3, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type ArcFinish = "graphite" | "titane";
export type ArcLight = "citron" | "ivoire";

const lightColors: Record<ArcLight, number> = { citron: 0xc6ff32, ivoire: 0xffcd88 };

function archPoint(index: number, offset = 0, depth = 0) {
  const angle = (230 - index * 186) * Math.PI / 180;
  const thickness = .17 - index * .105;
  const radial = thickness * offset;
  return new Vector3(
    -.05 + (1.38 + radial) * Math.cos(angle),
    1.18 + (1.52 + radial) * Math.sin(angle),
    depth,
  );
}

export function createArcScene(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(33, 1, .1, 28);
  const scene = new Scene();
  const studio = new RoomEnvironment();
  const reflections = new PMREMGenerator(renderer);
  const environment = reflections.fromScene(studio, .045);
  scene.environment = environment.texture;
  scene.environmentIntensity = .58;
  studio.dispose();
  reflections.dispose();
  const product = new Group();
  scene.add(product);

  const shape = new Shape();
  const samples = 64;
  for (let index = 0; index <= samples; index++) {
    const { x, y } = archPoint(index / samples, 1);
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let index = samples; index >= 0; index--) {
    const { x, y } = archPoint(index / samples, -1);
    shape.lineTo(x, y);
  }
  shape.closePath();

  const archGeometry = new ExtrudeGeometry(shape, {
    depth: .175, bevelEnabled: true, bevelThickness: .025, bevelSize: .032, bevelSegments: 3,
  });
  archGeometry.translate(0, 0, -.0875);
  const baseGeometry = new CylinderGeometry(.64, .66, .09, 64);
  const diffuserPath = new CatmullRomCurve3(Array.from({ length: 45 }, (_, index) =>
    archPoint(.038 + index / 44 * .924, -1.04, .105)
  ));
  const diffuserGeometry = new TubeGeometry(diffuserPath, 80, .019, 8, false);

  const shellMaterial = new MeshStandardMaterial({ color: 0x414542, roughness: .32, metalness: .76 });
  const diffuserMaterial = new MeshBasicMaterial({ color: lightColors.citron });
  const wireMaterial = new LineBasicMaterial({ color: 0xbbef90, transparent: true, opacity: .77 });
  const solid = new Group();
  const wire = new Group();
  const wires: BufferGeometry[] = [];

  for (const geometry of [archGeometry, baseGeometry]) {
    const surface = new Mesh(geometry, shellMaterial);
    const edges = new EdgesGeometry(geometry, 12);
    const outline = new LineSegments(edges, wireMaterial);
    if (geometry === baseGeometry) {
      const root = archPoint(0);
      surface.position.set(root.x + .15, -.02, 0);
      outline.position.copy(surface.position);
    }
    solid.add(surface);
    wire.add(outline);
    wires.push(edges);
  }
  // Ribs describe the cross section of the technical view without exposing triangulated faces.
  const ribPoints: Vector3[] = [];
  for (let index = 0; index <= 24; index++) {
    const progress = index / 24;
    ribPoints.push(archPoint(progress, -1, .087), archPoint(progress, 1, .087));
    ribPoints.push(archPoint(progress, -1, -.087), archPoint(progress, 1, -.087));
  }
  const ribs = new BufferGeometry().setFromPoints(ribPoints);
  wires.push(ribs);
  wire.add(new LineSegments(ribs, wireMaterial));
  product.add(solid, wire, new Mesh(diffuserGeometry, diffuserMaterial));
  wire.visible = false;

  const mainLight = new DirectionalLight(0xf2f5ff, 3.0);
  mainLight.position.set(2, 4, 3);
  const rimLight = new DirectionalLight(0xe0eadf, 3.3);
  rimLight.position.set(-2, 2, -3);
  const fill = new DirectionalLight(0xc9ddb8, 1.0);
  fill.position.set(-4, 0, 4);
  const glow = new PointLight(lightColors.citron, 13, 4);
  glow.position.set(.15, 1.18, .55);
  scene.add(new AmbientLight(0xe9eeec, 1.35), mainLight, rimLight, fill, glow);

  function render() {
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const cameraDistance = Math.max(5.6, 5.15 / camera.aspect);
    camera.position.set(.5, 1.75, cameraDistance);
    camera.lookAt(-.15, 1.27, 0);
    camera.updateProjectionMatrix();
    render();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();

  return {
    rotate(delta: number) {
      product.rotation.y = (product.rotation.y + delta) % (Math.PI * 2);
      render();
    },
    configure(finish: ArcFinish, light: ArcLight, technical: boolean) {
      shellMaterial.color.set(finish === "graphite" ? 0x414542 : 0xbabfbe);
      shellMaterial.roughness = finish === "graphite" ? .32 : .25;
      diffuserMaterial.color.set(lightColors[light]);
      glow.color.set(lightColors[light]);
      solid.visible = !technical;
      wire.visible = technical;
      render();
    },
    dispose() {
      observer.disconnect();
      [archGeometry, baseGeometry, diffuserGeometry, ...wires].forEach(geometry => geometry.dispose());
      [shellMaterial, diffuserMaterial, wireMaterial].forEach(material => material.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
