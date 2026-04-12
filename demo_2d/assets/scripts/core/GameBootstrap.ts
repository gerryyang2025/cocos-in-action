import {
  _decorator,
  Camera,
  Canvas,
  Color,
  Component,
  Graphics,
  Layers,
  Node,
  UIOpacity,
  UITransform,
  view,
} from 'cc';
import {
  BLOCK_SIZE,
  PLAYER_BASE_Y,
  ROAD_LENGTH,
  WORLD_GROUND_RATIO,
  WORLD_LEFT_RATIO,
} from './GameDefine';
import { GameManager } from './GameManager';
import { PlayerController } from '../player/PlayerController';
import { RoadGenerator } from '../world/RoadGenerator';
import { CameraFollow } from '../world/CameraFollow';
import { UIController } from '../ui/UIController';

const { ccclass } = _decorator;

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
  private _initialized = false;

  start() {
    if (this._initialized) {
      return;
    }

    this._initialized = true;
    this.buildScene();
  }

  private buildScene() {
    const visibleSize = view.getVisibleSize();

    const canvasNode = this.createNode('Canvas', this.node);
    canvasNode.addComponent(UITransform).setContentSize(visibleSize.width, visibleSize.height);
    const canvas = canvasNode.addComponent(Canvas);
    canvas.alignCanvasWithScreen = true;

    const cameraNode = new Node('MainCamera');
    canvasNode.addChild(cameraNode);
    const camera = cameraNode.addComponent(Camera);
    camera.projection = Camera.ProjectionType.ORTHO;
    camera.orthoHeight = visibleSize.height * 0.5;
    camera.visibility = Layers.Enum.UI_2D;
    camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
    camera.clearColor = new Color(15, 20, 36, 255);
    cameraNode.setPosition(0, 0, 1000);
    canvas.cameraComponent = camera;

    const background = this.createNode('Background', canvasNode);
    background.setPosition(0, 0, 0);
    background.addComponent(UITransform).setContentSize(visibleSize.width, visibleSize.height);
    this.drawBackground(background, visibleSize.width, visibleSize.height);

    const worldRoot = this.createNode('WorldRoot', canvasNode);
    const worldOriginX = -visibleSize.width * WORLD_LEFT_RATIO + BLOCK_SIZE * 0.5;
    const worldOriginY = -visibleSize.height * WORLD_GROUND_RATIO;
    worldRoot.setPosition(worldOriginX, worldOriginY, 0);

    const trackGlow = this.createNode('TrackGlow', worldRoot);
    trackGlow.setPosition((ROAD_LENGTH - 1) * BLOCK_SIZE * 0.5, 8, 0);
    trackGlow.addComponent(UITransform).setContentSize(ROAD_LENGTH * BLOCK_SIZE + visibleSize.width * 0.35, 220);
    this.drawTrackGlow(trackGlow, ROAD_LENGTH * BLOCK_SIZE + visibleSize.width * 0.35);

    const roadRoot = this.createNode('RoadRoot', worldRoot);
    const roadGenerator = roadRoot.addComponent(RoadGenerator);
    roadGenerator.initializeRoad(ROAD_LENGTH);

    const player = this.createNode('Player', worldRoot);
    player.setPosition(0, PLAYER_BASE_Y, 0);
    const playerCtrl = player.addComponent(PlayerController);
    playerCtrl.initializePlayer();

    const cameraFollow = worldRoot.addComponent(CameraFollow);
    cameraFollow.initializeFollow(player, worldOriginX, worldOriginY, visibleSize.width);

    const uiRoot = this.createNode('UIRoot', canvasNode);
    const uiController = uiRoot.addComponent(UIController);
    uiController.initializeUI();

    const gameManager = this.node.addComponent(GameManager);
    gameManager.initialize(roadGenerator, playerCtrl, cameraFollow, uiController);
  }

  private createNode(name: string, parent: Node) {
    const node = new Node(name);
    node.layer = Layers.Enum.UI_2D;
    parent.addChild(node);
    return node;
  }

  private drawBackground(node: Node, width: number, height: number) {
    const base = node.addComponent(Graphics);
    base.fillColor = new Color(8, 12, 24, 255);
    base.rect(-width * 0.5, -height * 0.5, width, height);
    base.fill();

    base.fillColor = new Color(17, 25, 48, 255);
    base.rect(-width * 0.5, -height * 0.15, width, height * 0.65);
    base.fill();

    base.fillColor = new Color(28, 45, 78, 255);
    base.rect(-width * 0.5, -height * 0.08, width, height * 0.16);
    base.fill();

    base.fillColor = new Color(224, 108, 76, 120);
    base.rect(-width * 0.5, -height * 0.04, width, height * 0.05);
    base.fill();

    const moonBack = this.createGraphicsNode('MoonBack', node, width * 0.24, height * 0.22, 70);
    moonBack.fillColor = new Color(123, 232, 255, 255);
    moonBack.circle(0, 0, 92);
    moonBack.fill();

    const moonMid = this.createGraphicsNode('MoonMid', node, width * 0.24, height * 0.22, 96);
    moonMid.fillColor = new Color(196, 244, 255, 255);
    moonMid.circle(0, 0, 58);
    moonMid.fill();

    const moonCore = this.createGraphicsNode('MoonCore', node, width * 0.24, height * 0.22, 255);
    moonCore.fillColor = new Color(255, 250, 235, 255);
    moonCore.circle(0, 0, 44);
    moonCore.fill();

    const haze = this.createGraphicsNode('Haze', node, 0, -height * 0.02, 72);
    haze.fillColor = new Color(83, 212, 214, 255);
    haze.rect(-width * 0.5, -height * 0.02, width, height * 0.12);
    haze.fill();

    const beam = this.createGraphicsNode('Beam', node, -width * 0.22, height * 0.08, 36);
    beam.fillColor = new Color(255, 184, 140, 255);
    beam.moveTo(-32, -height * 0.22);
    beam.lineTo(26, -height * 0.22);
    beam.lineTo(width * 0.18, height * 0.34);
    beam.lineTo(width * 0.12, height * 0.34);
    beam.close();
    beam.fill();

    const stars = this.createGraphicsNode('Stars', node, 0, 0, 255);
    stars.fillColor = new Color(241, 248, 255, 255);
    for (let index = 0; index < 20; index++) {
      const x = -width * 0.45 + index * (width * 0.048) + (index % 3) * 7;
      const y = height * 0.11 + (index % 5) * 24 + ((index * 13) % 9);
      stars.circle(x, y, 1.5 + (index % 3) * 0.7);
      stars.fill();
    }

    this.drawSkylineLayer(node, width, -height * 0.5 + 90, 132, 12, new Color(17, 27, 45, 255), new Color(255, 198, 126, 255), 126, 1);
    this.drawSkylineLayer(node, width, -height * 0.5 + 48, 190, 10, new Color(22, 36, 60, 255), new Color(118, 235, 255, 255), 168, 2);
    this.drawSkylineLayer(node, width, -height * 0.5 + 8, 250, 8, new Color(10, 18, 34, 255), new Color(255, 189, 112, 255), 220, 3);
  }

  private drawTrackGlow(node: Node, width: number) {
    const graphics = node.addComponent(Graphics);

    graphics.fillColor = new Color(60, 198, 214, 28);
    graphics.rect(-width * 0.5, -16, width, 46);
    graphics.fill();

    graphics.fillColor = new Color(242, 105, 92, 32);
    graphics.rect(-width * 0.5, -6, width, 18);
    graphics.fill();

    graphics.fillColor = new Color(214, 252, 255, 78);
    for (let index = 0; index < 28; index++) {
      const stripeWidth = 16;
      const gap = width / 28;
      const startX = -width * 0.5 + gap * index + 4;
      graphics.rect(startX, 4, stripeWidth, 4);
      graphics.fill();
    }
  }

  private drawSkylineLayer(
    parent: Node,
    width: number,
    baseY: number,
    maxHeight: number,
    buildingCount: number,
    bodyColor: Color,
    windowColor: Color,
    opacity: number,
    seed: number,
  ) {
    const layer = this.createNode(`Skyline-${seed}`, parent);
    layer.setPosition(0, baseY, 0);
    layer.addComponent(UIOpacity).opacity = opacity;

    const graphics = layer.addComponent(Graphics);
    let cursor = -width * 0.58;

    for (let index = 0; index < buildingCount; index++) {
      const widthFactor = this.seededValue(seed, index * 2 + 1);
      const heightFactor = this.seededValue(seed + 9, index * 2 + 3);
      const buildingWidth = 46 + widthFactor * 72;
      const buildingHeight = maxHeight * (0.38 + heightFactor * 0.62);

      graphics.fillColor = new Color(
        Math.min(255, bodyColor.r + ((index + seed) % 2) * 8),
        Math.min(255, bodyColor.g + ((index + seed) % 3) * 8),
        Math.min(255, bodyColor.b + ((index + seed) % 4) * 10),
        255,
      );
      graphics.rect(cursor, 0, buildingWidth, buildingHeight);
      graphics.fill();

      const roofHeight = 6 + ((index + seed) % 4) * 2;
      graphics.fillColor = new Color(bodyColor.r + 18, bodyColor.g + 22, Math.min(255, bodyColor.b + 26), 255);
      graphics.rect(cursor, buildingHeight - roofHeight, buildingWidth, roofHeight);
      graphics.fill();

      if ((index + seed) % 3 === 0) {
        const antennaX = cursor + buildingWidth * 0.5;
        graphics.fillColor = new Color(windowColor.r, windowColor.g, windowColor.b, 255);
        graphics.rect(antennaX - 1.5, buildingHeight, 3, 18);
        graphics.fill();
      }

      const columnCount = Math.max(1, Math.floor(buildingWidth / 22));
      const rowCount = Math.max(2, Math.floor(buildingHeight / 24));

      for (let row = 0; row < rowCount; row++) {
        for (let col = 0; col < columnCount; col++) {
          const chance = this.seededValue(seed + row, index * 10 + col);
          if (chance < 0.44) {
            continue;
          }

          const windowWidth = 6 + (col % 2);
          const windowHeight = 9 + (row % 2);
          const x = cursor + 8 + col * ((buildingWidth - 16) / Math.max(1, columnCount));
          const y = 10 + row * ((buildingHeight - 28) / Math.max(1, rowCount));
          graphics.fillColor = new Color(windowColor.r, windowColor.g, windowColor.b, chance > 0.78 ? 255 : 186);
          graphics.rect(x, y, windowWidth, windowHeight);
          graphics.fill();
        }
      }

      cursor += buildingWidth + 8 + this.seededValue(seed + 5, index) * 18;
      if (cursor > width * 0.62) {
        break;
      }
    }
  }

  private createGraphicsNode(name: string, parent: Node, x: number, y: number, opacity: number) {
    const node = this.createNode(name, parent);
    node.setPosition(x, y, 0);
    node.addComponent(UIOpacity).opacity = opacity;
    return node.addComponent(Graphics);
  }

  private seededValue(seed: number, index: number) {
    const value = Math.sin(seed * 97.31 + index * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  }
}
