import {
  _decorator,
  Color,
  Component,
  EventTouch,
  Graphics,
  HorizontalTextAlignment,
  Label,
  Layers,
  Node,
  UIOpacity,
  UITransform,
  VerticalTextAlignment,
  view,
} from 'cc';
import { GAME_TITLE } from '../core/GameDefine';

const { ccclass } = _decorator;

@ccclass('UIController')
export class UIController extends Component {
  private _startMenu: Node | null = null;
  private _resultPanel: Node | null = null;
  private _hudRoot: Node | null = null;
  private _touchHints: Node | null = null;

  private _stepLabel: Label | null = null;
  private _bestLabel: Label | null = null;
  private _startBestLabel: Label | null = null;
  private _resultReasonLabel: Label | null = null;
  private _resultScoreLabel: Label | null = null;

  private _onStart: (() => void) | null = null;
  private _onRetry: (() => void) | null = null;

  public initializeUI() {
    if (this._startMenu) {
      return;
    }

    const visibleSize = view.getVisibleSize();
    this.node.layer = Layers.Enum.UI_2D;

    this._hudRoot = new Node('HUD');
    this._hudRoot.layer = Layers.Enum.UI_2D;
    this.node.addChild(this._hudRoot);

    this._stepLabel = this.createHudBadge(this._hudRoot, 'STEP 0', -visibleSize.width * 0.5 + 126, visibleSize.height * 0.5 - 52, 208, new Color(255, 146, 102, 255));
    this._bestLabel = this.createHudBadge(this._hudRoot, 'BEST 0', visibleSize.width * 0.5 - 126, visibleSize.height * 0.5 - 52, 208, new Color(103, 232, 255, 255));
    this._hudRoot.active = false;

    this._startMenu = this.createPanel('StartMenu', 468, 316, 0, 24, new Color(90, 226, 255, 255));
    this.createLabel(this._startMenu, 'CITY TRIAL 01', 18, 0, 118, 360, 24, new Color(117, 224, 255, 255));
    this.createLabel(this._startMenu, GAME_TITLE, 52, 0, 78, 390, 56, new Color(248, 248, 252, 255));
    this.createLabel(this._startMenu, 'Short hop across lit rooftops and keep the run alive.', 20, 0, 34, 386, 28, new Color(213, 223, 236, 255));
    this.createLabel(this._startMenu, 'Left click / left touch / A / J -> 1 STEP', 20, 0, -4, 386, 26, new Color(235, 192, 154, 255));
    this.createLabel(this._startMenu, 'Right click / right touch / D / K -> 2 STEP', 20, 0, -32, 386, 26, new Color(155, 232, 248, 255));
    this._startBestLabel = this.createLabel(this._startMenu, 'BEST 0', 26, 0, -70, 360, 30, new Color(143, 228, 255, 255));
    this.createButton(this._startMenu, 'PLAY RUN', 194, 56, 0, -118, new Color(250, 108, 95, 255), () => {
      this._onStart?.();
    });
    this.node.addChild(this._startMenu);

    this._resultPanel = this.createPanel('ResultPanel', 454, 272, 0, 20, new Color(255, 164, 112, 255));
    this.createLabel(this._resultPanel, 'RUN ENDED', 42, 0, 84, 350, 42, new Color(248, 248, 252, 255));
    this._resultReasonLabel = this.createLabel(this._resultPanel, 'You missed the roof.', 22, 0, 26, 360, 28, new Color(213, 223, 236, 255));
    this._resultScoreLabel = this.createLabel(this._resultPanel, 'STEP 0', 30, 0, -20, 360, 36, new Color(143, 228, 255, 255));
    this.createButton(this._resultPanel, 'RUN AGAIN', 194, 56, 0, -96, new Color(85, 222, 242, 255), () => {
      this._onRetry?.();
    });
    this.node.addChild(this._resultPanel);
    this._resultPanel.active = false;

    this._touchHints = new Node('TouchHints');
    this._touchHints.layer = Layers.Enum.UI_2D;
    this.node.addChild(this._touchHints);
    this.createTouchHint(this._touchHints, 'SHORT', '1 STEP', -visibleSize.width * 0.25, -visibleSize.height * 0.5 + 60, visibleSize.width * 0.46, 92, new Color(255, 153, 106, 255));
    this.createTouchHint(this._touchHints, 'LONG', '2 STEP', visibleSize.width * 0.25, -visibleSize.height * 0.5 + 60, visibleSize.width * 0.46, 92, new Color(99, 236, 255, 255));
    this._touchHints.active = false;
  }

  public setStartHandler(handler: () => void) {
    this._onStart = handler;
  }

  public setRetryHandler(handler: () => void) {
    this._onRetry = handler;
  }

  public showStartMenu(bestScore: number) {
    if (!this._startMenu || !this._hudRoot || !this._touchHints) {
      return;
    }

    this._startMenu.active = true;
    this._hudRoot.active = false;
    this._touchHints.active = false;

    if (this._resultPanel) {
      this._resultPanel.active = false;
    }

    if (this._startBestLabel) {
      this._startBestLabel.string = `BEST ${bestScore}`;
    }
  }

  public showPlayingUI(bestScore: number) {
    if (!this._hudRoot || !this._touchHints) {
      return;
    }

    if (this._startMenu) {
      this._startMenu.active = false;
    }
    if (this._resultPanel) {
      this._resultPanel.active = false;
    }

    this._hudRoot.active = true;
    this._touchHints.active = true;
    this.updateSteps(0);
    this.updateBest(bestScore);
  }

  public showResult(score: number, bestScore: number, reason: string) {
    if (!this._resultPanel || !this._touchHints) {
      return;
    }

    if (this._startMenu) {
      this._startMenu.active = false;
    }
    if (this._hudRoot) {
      this._hudRoot.active = true;
    }

    this._touchHints.active = false;
    this._resultPanel.active = true;

    if (this._resultReasonLabel) {
      this._resultReasonLabel.string = reason.toUpperCase();
    }
    if (this._resultScoreLabel) {
      this._resultScoreLabel.string = `STEP ${score}   BEST ${bestScore}`;
    }
  }

  public updateSteps(value: number) {
    if (this._stepLabel) {
      this._stepLabel.string = `STEP ${value}`;
    }
  }

  public updateBest(value: number) {
    if (this._bestLabel) {
      this._bestLabel.string = `BEST ${value}`;
    }
  }

  private createPanel(name: string, width: number, height: number, x: number, y: number, accentColor: Color) {
    const panel = new Node(name);
    panel.layer = Layers.Enum.UI_2D;
    panel.setPosition(x, y, 0);

    const shadow = new Node('Shadow');
    shadow.layer = Layers.Enum.UI_2D;
    shadow.setPosition(8, -8, 0);
    shadow.addComponent(UITransform).setContentSize(width, height);
    shadow.addComponent(UIOpacity).opacity = 120;
    panel.addChild(shadow);

    const shadowGraphics = shadow.addComponent(Graphics);
    shadowGraphics.fillColor = new Color(3, 7, 16, 255);
    this.drawCutShape(shadowGraphics, width, height, 18);
    shadowGraphics.fill();

    const body = new Node('Body');
    body.layer = Layers.Enum.UI_2D;
    body.addComponent(UITransform).setContentSize(width, height);
    panel.addChild(body);

    const graphics = body.addComponent(Graphics);
    graphics.fillColor = new Color(13, 21, 38, 255);
    this.drawCutShape(graphics, width, height, 18);
    graphics.fill();

    graphics.strokeColor = new Color(accentColor.r, accentColor.g, accentColor.b, 210);
    graphics.lineWidth = 4;
    this.drawCutShape(graphics, width, height, 18);
    graphics.stroke();

    graphics.fillColor = new Color(accentColor.r, accentColor.g, accentColor.b, 255);
    graphics.rect(-width * 0.5 + 22, height * 0.5 - 16, width * 0.42, 6);
    graphics.fill();

    graphics.fillColor = new Color(255, 255, 255, 18);
    graphics.rect(-width * 0.5 + 22, height * 0.5 - 30, width * 0.56, 6);
    graphics.fill();

    return panel;
  }

  private createButton(parent: Node, text: string, width: number, height: number, x: number, y: number, accentColor: Color, onTap: () => void) {
    const button = new Node(`${text}Button`);
    button.layer = Layers.Enum.UI_2D;
    button.setPosition(x, y, 0);
    button.addComponent(UITransform).setContentSize(width, height);
    parent.addChild(button);

    const shadow = new Node('Shadow');
    shadow.layer = Layers.Enum.UI_2D;
    shadow.setPosition(6, -6, 0);
    shadow.addComponent(UITransform).setContentSize(width, height);
    shadow.addComponent(UIOpacity).opacity = 132;
    button.addChild(shadow);

    const shadowGraphics = shadow.addComponent(Graphics);
    shadowGraphics.fillColor = new Color(7, 11, 24, 255);
    this.drawCutShape(shadowGraphics, width, height, 14);
    shadowGraphics.fill();

    const body = new Node('Body');
    body.layer = Layers.Enum.UI_2D;
    body.addComponent(UITransform).setContentSize(width, height);
    button.addChild(body);

    const graphics = body.addComponent(Graphics);
    graphics.fillColor = accentColor;
    this.drawCutShape(graphics, width, height, 14);
    graphics.fill();

    graphics.fillColor = new Color(255, 255, 255, 74);
    graphics.rect(-width * 0.5 + 16, height * 0.5 - 14, width * 0.52, 6);
    graphics.fill();

    graphics.strokeColor = new Color(255, 248, 236, 210);
    graphics.lineWidth = 3;
    this.drawCutShape(graphics, width, height, 14);
    graphics.stroke();

    this.createLabel(button, text.toUpperCase(), 24, 0, 0, width, height, new Color(255, 248, 248, 255));
    button.on(Node.EventType.TOUCH_END, (_event: EventTouch) => onTap(), this);
    button.on(Node.EventType.MOUSE_UP, () => onTap(), this);
  }

  private createTouchHint(parent: Node, caption: string, text: string, x: number, y: number, width: number, height: number, accentColor: Color) {
    const hint = new Node(text);
    hint.layer = Layers.Enum.UI_2D;
    hint.setPosition(x, y, 0);
    parent.addChild(hint);

    const transform = hint.addComponent(UITransform);
    transform.setContentSize(width, height);

    const opacity = hint.addComponent(UIOpacity);
    opacity.opacity = 92;

    const graphics = hint.addComponent(Graphics);
    graphics.fillColor = new Color(12, 19, 34, 255);
    this.drawCutShape(graphics, width, height, 18);
    graphics.fill();

    graphics.strokeColor = new Color(accentColor.r, accentColor.g, accentColor.b, 178);
    graphics.lineWidth = 3;
    this.drawCutShape(graphics, width, height, 18);
    graphics.stroke();

    graphics.fillColor = new Color(accentColor.r, accentColor.g, accentColor.b, 255);
    graphics.rect(-width * 0.5 + 20, height * 0.5 - 14, width * 0.34, 6);
    graphics.fill();

    this.createLabel(hint, caption, 16, 0, 20, width, 20, accentColor);
    this.createLabel(hint, text, 26, 0, -8, width, 30, new Color(240, 248, 255, 255));
  }

  private createHudBadge(parent: Node, text: string, x: number, y: number, width: number, accentColor: Color) {
    const badge = new Node(`Badge-${text}`);
    badge.layer = Layers.Enum.UI_2D;
    badge.setPosition(x, y, 0);
    parent.addChild(badge);

    const shadow = new Node('Shadow');
    shadow.layer = Layers.Enum.UI_2D;
    shadow.setPosition(4, -4, 0);
    shadow.addComponent(UITransform).setContentSize(width, 44);
    shadow.addComponent(UIOpacity).opacity = 118;
    badge.addChild(shadow);

    const shadowGraphics = shadow.addComponent(Graphics);
    shadowGraphics.fillColor = new Color(4, 7, 16, 255);
    this.drawCutShape(shadowGraphics, width, 44, 12);
    shadowGraphics.fill();

    const panel = new Node('Panel');
    panel.layer = Layers.Enum.UI_2D;
    panel.addComponent(UITransform).setContentSize(width, 44);
    badge.addChild(panel);

    const panelGraphics = panel.addComponent(Graphics);
    panelGraphics.fillColor = new Color(12, 18, 33, 255);
    this.drawCutShape(panelGraphics, width, 44, 12);
    panelGraphics.fill();

    panelGraphics.strokeColor = new Color(accentColor.r, accentColor.g, accentColor.b, 196);
    panelGraphics.lineWidth = 3;
    this.drawCutShape(panelGraphics, width, 44, 12);
    panelGraphics.stroke();

    panelGraphics.fillColor = accentColor;
    panelGraphics.rect(-width * 0.5 + 14, 44 * 0.5 - 12, width * 0.3, 4);
    panelGraphics.fill();

    return this.createLabel(badge, text, 24, 0, 0, width, 36, new Color(244, 248, 255, 255));
  }

  private createLabel(parent: Node, text: string, fontSize: number, x: number, y: number, width: number, height: number, color: Color) {
    const node = new Node(`Label-${text}`);
    node.layer = Layers.Enum.UI_2D;
    node.setPosition(x, y, 0);
    parent.addChild(node);

    const transform = node.addComponent(UITransform);
    transform.setContentSize(width, height);

    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = fontSize;
    label.lineHeight = Math.max(height, fontSize + 8);
    label.color = color;
    label.horizontalAlign = HorizontalTextAlignment.CENTER;
    label.verticalAlign = VerticalTextAlignment.CENTER;

    return label;
  }

  private drawCutShape(graphics: Graphics, width: number, height: number, cut: number) {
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
