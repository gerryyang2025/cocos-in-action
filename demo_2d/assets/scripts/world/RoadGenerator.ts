import { _decorator, Color, Component, Graphics, Layers, Node, UIOpacity, UITransform } from 'cc';
import { BLOCK_HEIGHT, BLOCK_SIZE, BlockType, ROAD_LENGTH } from '../core/GameDefine';

const { ccclass } = _decorator;

@ccclass('RoadGenerator')
export class RoadGenerator extends Component {
  private _roadLength = ROAD_LENGTH;
  private _road: BlockType[] = [];

  public initializeRoad(length = ROAD_LENGTH) {
    this._roadLength = length;
  }

  public getRoadLength() {
    return this._roadLength;
  }

  public generateRoad(difficultyLevel = 0) {
    const currentChildren = [...this.node.children];
    this.node.removeAllChildren();
    currentChildren.forEach((child) => child.destroy());

    this._road = [BlockType.STONE];
    const holeChance = Math.min(0.24 + difficultyLevel * 0.03, 0.42);

    for (let index = 1; index < this._roadLength; index++) {
      const previous = this._road[index - 1];
      if (previous === BlockType.NONE) {
        this._road.push(BlockType.STONE);
        continue;
      }

      this._road.push(Math.random() < holeChance ? BlockType.NONE : BlockType.STONE);
    }

    for (let index = 0; index < this._road.length; index++) {
      if (this._road[index] !== BlockType.STONE) {
        continue;
      }

      const block = this.createBlock(index);
      this.node.addChild(block);
    }
  }

  public isSafe(index: number) {
    return index >= 0 && index < this._road.length && this._road[index] === BlockType.STONE;
  }

  private createBlock(index: number) {
    const block = new Node(`Block-${index}`);
    block.layer = Layers.Enum.UI_2D;
    block.setPosition(index * BLOCK_SIZE, 0, 0);

    const facadeHeight = 44 + ((index * 17) % 56);
    block.addComponent(UITransform).setContentSize(BLOCK_SIZE + 10, BLOCK_HEIGHT + facadeHeight + 36);

    const glow = new Node('Glow');
    glow.layer = Layers.Enum.UI_2D;
    glow.setPosition(0, 12, 0);
    glow.addComponent(UITransform).setContentSize(BLOCK_SIZE + 18, BLOCK_HEIGHT + 18);
    glow.addComponent(UIOpacity).opacity = 52;
    block.addChild(glow);

    const glowGraphics = glow.addComponent(Graphics);
    glowGraphics.fillColor = index % 2 === 0 ? new Color(95, 232, 255, 255) : new Color(255, 163, 105, 255);
    this.drawCutRect(glowGraphics, BLOCK_SIZE + 12, BLOCK_HEIGHT - 6, 12);
    glowGraphics.fill();

    const facade = new Node('Facade');
    facade.layer = Layers.Enum.UI_2D;
    facade.setPosition(0, -facadeHeight * 0.5 - 14, 0);
    facade.addComponent(UITransform).setContentSize(BLOCK_SIZE - 8, facadeHeight);
    block.addChild(facade);

    const facadeGraphics = facade.addComponent(Graphics);
    const facadeColor = index % 2 === 0
      ? new Color(25, 36, 56, 255)
      : new Color(31, 43, 67, 255);
    facadeGraphics.fillColor = facadeColor;
    facadeGraphics.rect(-(BLOCK_SIZE - 12) * 0.5, -facadeHeight * 0.5, BLOCK_SIZE - 12, facadeHeight);
    facadeGraphics.fill();

    facadeGraphics.fillColor = new Color(11, 18, 30, 255);
    facadeGraphics.rect((BLOCK_SIZE - 12) * 0.5 - 8, -facadeHeight * 0.5, 8, facadeHeight);
    facadeGraphics.fill();

    const windowColor = index % 3 === 0
      ? new Color(255, 193, 116, 255)
      : new Color(103, 232, 255, 255);
    const columnCount = 2 + (index % 2);
    const rowCount = Math.max(2, Math.floor(facadeHeight / 20));
    for (let row = 0; row < rowCount; row++) {
      for (let col = 0; col < columnCount; col++) {
        if (((row + col + index) % 3) === 0) {
          continue;
        }

        const windowWidth = 8;
        const windowHeight = 10;
        const span = columnCount > 1 ? (BLOCK_SIZE - 26) / (columnCount - 1) : 0;
        const x = -(BLOCK_SIZE - 26) * 0.5 + col * span - windowWidth * 0.5;
        const y = facadeHeight * 0.5 - 18 - row * 18;
        facadeGraphics.fillColor = new Color(windowColor.r, windowColor.g, windowColor.b, 212);
        facadeGraphics.rect(x, y - windowHeight, windowWidth, windowHeight);
        facadeGraphics.fill();
      }
    }

    const roof = new Node('Roof');
    roof.layer = Layers.Enum.UI_2D;
    roof.setPosition(0, 12, 0);
    roof.addComponent(UITransform).setContentSize(BLOCK_SIZE, BLOCK_HEIGHT);
    block.addChild(roof);

    const roofGraphics = roof.addComponent(Graphics);
    const roofColor = index % 2 === 0
      ? new Color(74, 96, 127, 255)
      : new Color(89, 114, 148, 255);
    roofGraphics.fillColor = roofColor;
    this.drawCutRect(roofGraphics, BLOCK_SIZE - 4, BLOCK_HEIGHT - 12, 10);
    roofGraphics.fill();

    roofGraphics.fillColor = new Color(183, 199, 219, 255);
    roofGraphics.rect(-(BLOCK_SIZE - 4) * 0.5 + 4, (BLOCK_HEIGHT - 12) * 0.5 - 10, BLOCK_SIZE - 12, 8);
    roofGraphics.fill();

    roofGraphics.fillColor = index % 2 === 0
      ? new Color(93, 231, 255, 255)
      : new Color(255, 161, 96, 255);
    roofGraphics.rect(-(BLOCK_SIZE - 18) * 0.5, (BLOCK_HEIGHT - 12) * 0.5 - 18, BLOCK_SIZE - 18, 3);
    roofGraphics.fill();

    roofGraphics.fillColor = new Color(44, 58, 81, 255);
    roofGraphics.rect(-(BLOCK_SIZE - 24) * 0.5, -4, BLOCK_SIZE - 24, 6);
    roofGraphics.fill();

    const stripeCount = 2 + (index % 3);
    for (let stripe = 0; stripe < stripeCount; stripe++) {
      const x = -(BLOCK_SIZE - 30) * 0.5 + stripe * 18;
      roofGraphics.fillColor = new Color(221, 231, 245, 88);
      roofGraphics.rect(x, 10, 8, 18);
      roofGraphics.fill();
    }

    if (index === 0) {
      const startMark = new Node('StartMark');
      startMark.layer = Layers.Enum.UI_2D;
      startMark.setPosition(0, 25, 0);
      startMark.addComponent(UITransform).setContentSize(34, 18);
      block.addChild(startMark);

      const startGraphics = startMark.addComponent(Graphics);
      startGraphics.fillColor = new Color(255, 120, 102, 255);
      startGraphics.rect(-17, -9, 34, 18);
      startGraphics.fill();
    }

    return block;
  }

  private drawCutRect(graphics: Graphics, width: number, height: number, cut: number) {
    const halfWidth = width * 0.5;
    const halfHeight = height * 0.5;
    graphics.moveTo(-halfWidth + cut, -halfHeight);
    graphics.lineTo(halfWidth - cut, -halfHeight);
    graphics.lineTo(halfWidth, -halfHeight + cut);
    graphics.lineTo(halfWidth, halfHeight - cut);
    graphics.lineTo(halfWidth - cut, halfHeight);
    graphics.lineTo(-halfWidth + cut, halfHeight);
    graphics.lineTo(-halfWidth, halfHeight - cut);
    graphics.lineTo(-halfWidth, -halfHeight + cut);
    graphics.close();
  }
}
