import {
  _decorator,
  Color,
  Component,
  EventKeyboard,
  EventMouse,
  EventTouch,
  Graphics,
  Input,
  KeyCode,
  Layers,
  Node,
  UIOpacity,
  UITransform,
  Vec3,
  input,
  view,
} from 'cc';
import {
  BASE_JUMP_HEIGHT,
  BLOCK_SIZE,
  JumpEndPayload,
  LONG_JUMP_DURATION,
  PLAYER_BASE_Y,
  PLAYER_SIZE,
  SHORT_JUMP_DURATION,
} from '../core/GameDefine';

const { ccclass } = _decorator;

@ccclass('PlayerController')
export class PlayerController extends Component {
  public static readonly EVENT_JUMP_END = 'player-jump-end';

  private _body: Node | null = null;
  private _shadow: Node | null = null;
  private _glow: Node | null = null;
  private _trail: Node | null = null;
  private _landingRing: Node | null = null;

  private _shadowOpacity: UIOpacity | null = null;
  private _glowOpacity: UIOpacity | null = null;
  private _trailOpacity: UIOpacity | null = null;
  private _landingOpacity: UIOpacity | null = null;

  private _inputActive = false;
  private _jumping = false;
  private _jumpStep = 0;
  private _moveIndex = 0;
  private _elapsed = 0;
  private _time = 0;
  private _landingPulse = 0;
  private _jumpDuration = SHORT_JUMP_DURATION;
  private _jumpHeight = BASE_JUMP_HEIGHT;
  private readonly _startPos = new Vec3();
  private readonly _targetPos = new Vec3();

  public initializePlayer() {
    if (this._body) {
      return;
    }

    this.node.layer = Layers.Enum.UI_2D;
    this.node.setPosition(0, PLAYER_BASE_Y, 0);

    const shadow = new Node('Shadow');
    shadow.layer = Layers.Enum.UI_2D;
    shadow.setPosition(0, -PLAYER_BASE_Y + 10, 0);
    shadow.addComponent(UITransform).setContentSize(54, 16);
    this._shadowOpacity = shadow.addComponent(UIOpacity);
    this._shadowOpacity.opacity = 100;
    this.node.addChild(shadow);

    const shadowGraphics = shadow.addComponent(Graphics);
    shadowGraphics.fillColor = new Color(4, 6, 12, 255);
    shadowGraphics.circle(0, 0, 18);
    shadowGraphics.fill();
    shadow.setScale(1.6, 0.42, 1);

    const landingRing = new Node('LandingRing');
    landingRing.layer = Layers.Enum.UI_2D;
    landingRing.setPosition(0, -PLAYER_BASE_Y + 10, 0);
    landingRing.addComponent(UITransform).setContentSize(64, 24);
    this._landingOpacity = landingRing.addComponent(UIOpacity);
    this._landingOpacity.opacity = 0;
    this.node.addChild(landingRing);

    const ringGraphics = landingRing.addComponent(Graphics);
    ringGraphics.lineWidth = 3;
    ringGraphics.strokeColor = new Color(140, 244, 255, 255);
    ringGraphics.circle(0, 0, 22);
    ringGraphics.stroke();
    landingRing.setScale(0.5, 0.18, 1);

    const trail = new Node('Trail');
    trail.layer = Layers.Enum.UI_2D;
    trail.setPosition(-22, 8, 0);
    trail.addComponent(UITransform).setContentSize(50, 22);
    this._trailOpacity = trail.addComponent(UIOpacity);
    this._trailOpacity.opacity = 0;
    this.node.addChild(trail);

    const trailGraphics = trail.addComponent(Graphics);
    trailGraphics.fillColor = new Color(255, 142, 84, 255);
    trailGraphics.moveTo(-24, 0);
    trailGraphics.lineTo(6, 9);
    trailGraphics.lineTo(18, 5);
    trailGraphics.lineTo(6, 0);
    trailGraphics.lineTo(18, -5);
    trailGraphics.lineTo(6, -9);
    trailGraphics.close();
    trailGraphics.fill();

    const glow = new Node('Glow');
    glow.layer = Layers.Enum.UI_2D;
    glow.setPosition(0, 10, 0);
    glow.addComponent(UITransform).setContentSize(60, 60);
    this._glowOpacity = glow.addComponent(UIOpacity);
    this._glowOpacity.opacity = 92;
    this.node.addChild(glow);

    const glowGraphics = glow.addComponent(Graphics);
    glowGraphics.fillColor = new Color(113, 236, 255, 255);
    glowGraphics.circle(0, 0, 24);
    glowGraphics.fill();

    const body = new Node('Body');
    body.layer = Layers.Enum.UI_2D;
    body.setPosition(0, 8, 0);
    this.node.addChild(body);

    const bodyTransform = body.addComponent(UITransform);
    bodyTransform.setContentSize(PLAYER_SIZE, PLAYER_SIZE);

    const graphics = body.addComponent(Graphics);
    graphics.fillColor = new Color(255, 156, 68, 255);
    graphics.rect(-10, -18, 20, 12);
    graphics.fill();

    graphics.fillColor = new Color(232, 78, 82, 255);
    graphics.rect(-18, -8, 36, 28);
    graphics.fill();

    graphics.fillColor = new Color(255, 124, 98, 255);
    graphics.rect(-18, 12, 36, 8);
    graphics.fill();

    graphics.fillColor = new Color(241, 248, 255, 255);
    graphics.rect(-12, 8, 24, 10);
    graphics.fill();

    graphics.fillColor = new Color(96, 242, 255, 255);
    graphics.rect(-10, 10, 20, 6);
    graphics.fill();

    graphics.fillColor = new Color(40, 48, 70, 255);
    graphics.rect(-18, -14, 8, 6);
    graphics.rect(10, -14, 8, 6);
    graphics.fill();

    graphics.fillColor = new Color(255, 221, 182, 255);
    graphics.rect(-6, -24, 12, 6);
    graphics.fill();

    this._body = body;
    this._shadow = shadow;
    this._trail = trail;
    this._glow = glow;
    this._landingRing = landingRing;
    this.resetPlayer();
  }

  public setInputActive(active: boolean) {
    if (this._inputActive === active) {
      return;
    }

    this._inputActive = active;
    if (active) {
      input.on(Input.EventType.MOUSE_UP, this.onMouseUp, this);
      input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
      input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
      return;
    }

    input.off(Input.EventType.MOUSE_UP, this.onMouseUp, this);
    input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
    input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
  }

  public resetPlayer() {
    this._jumping = false;
    this._jumpStep = 0;
    this._moveIndex = 0;
    this._elapsed = 0;
    this._landingPulse = 0;
    this.node.setPosition(0, PLAYER_BASE_Y, 0);

    if (this._body) {
      this._body.setScale(1, 1, 1);
      this._body.setPosition(0, 8, 0);
      this._body.setRotationFromEuler(0, 0, 0);
    }

    this.updateGroundEffects(0, 0);
    this.updateIdleVisuals();
  }

  public getMoveIndex() {
    return this._moveIndex;
  }

  onDestroy() {
    this.setInputActive(false);
  }

  update(deltaTime: number) {
    this._time += deltaTime;

    if (!this._jumping) {
      this.updateIdleVisuals();
      this.updateLandingPulse(deltaTime);
      return;
    }

    this._elapsed += deltaTime;
    const ratio = Math.min(this._elapsed / this._jumpDuration, 1);
    const nextX = this._startPos.x + (this._targetPos.x - this._startPos.x) * ratio;
    const arc = Math.sin(ratio * Math.PI);
    const nextY = PLAYER_BASE_Y + this._jumpHeight * arc;
    this.node.setPosition(nextX, nextY, 0);
    this.updateJumpVisuals(arc, ratio);

    if (ratio < 1) {
      this.updateLandingPulse(deltaTime);
      return;
    }

    this._jumping = false;
    this.node.setPosition(this._targetPos.x, PLAYER_BASE_Y, 0);
    this.startLandingPulse();
    this.updateIdleVisuals();

    const payload: JumpEndPayload = {
      moveIndex: this._moveIndex,
      step: this._jumpStep,
    };
    this.node.emit(PlayerController.EVENT_JUMP_END, payload);
  }

  private onMouseUp(event: EventMouse) {
    if (!this._inputActive) {
      return;
    }

    if (event.getButton() === 0) {
      this.tryJump(1);
    } else if (event.getButton() === 2) {
      this.tryJump(2);
    }
  }

  private onTouchStart(event: EventTouch) {
    if (!this._inputActive) {
      return;
    }

    const visibleSize = view.getVisibleSize();
    const location = event.getUILocation();
    this.tryJump(location.x < visibleSize.width * 0.5 ? 1 : 2);
  }

  private onKeyDown(event: EventKeyboard) {
    if (!this._inputActive) {
      return;
    }

    switch (event.keyCode) {
      case KeyCode.KEY_A:
      case KeyCode.ARROW_LEFT:
      case KeyCode.KEY_J:
      case KeyCode.SPACE:
        this.tryJump(1);
        break;
      case KeyCode.KEY_D:
      case KeyCode.ARROW_RIGHT:
      case KeyCode.KEY_K:
      case KeyCode.ENTER:
        this.tryJump(2);
        break;
      default:
        break;
    }
  }

  private tryJump(step: number) {
    if (this._jumping || step < 1 || step > 2) {
      return;
    }

    this._jumping = true;
    this._jumpStep = step;
    this._elapsed = 0;
    this._jumpDuration = step === 1 ? SHORT_JUMP_DURATION : LONG_JUMP_DURATION;
    this._jumpHeight = BASE_JUMP_HEIGHT + (step - 1) * 24;
    this._moveIndex += step;

    this._startPos.set(this.node.position.x, this.node.position.y, this.node.position.z);
    this._targetPos.set(this._startPos.x + step * BLOCK_SIZE, PLAYER_BASE_Y, 0);
    this._landingPulse = 0;
  }

  private updateJumpVisuals(arc: number, ratio: number) {
    if (this._body) {
      const stretch = 1 + arc * 0.14;
      const squash = 1 - arc * 0.2;
      const tilt = this._jumpStep === 1
        ? -6 + ratio * 12
        : -10 + ratio * 18;

      this._body.setScale(stretch, squash, 1);
      this._body.setPosition(0, 8 + arc * 8, 0);
      this._body.setRotationFromEuler(0, 0, tilt);
    }

    if (this._trail) {
      this._trail.setPosition(-24 - this._jumpStep * 6, 8 + arc * 2, 0);
      this._trail.setScale(0.9 + arc * 0.42 + this._jumpStep * 0.06, 0.8 + arc * 0.18, 1);
    }

    if (this._trailOpacity) {
      this._trailOpacity.opacity = Math.floor(68 + arc * 146);
    }

    if (this._glow) {
      this._glow.setScale(0.94 + arc * 0.28, 0.94 + arc * 0.28, 1);
    }

    if (this._glowOpacity) {
      this._glowOpacity.opacity = Math.floor(88 + arc * 92);
    }

    this.updateGroundEffects(arc, ratio);
  }

  private updateIdleVisuals() {
    const pulse = 0.98 + Math.sin(this._time * 4.6) * 0.04;
    const bodyLift = Math.sin(this._time * 4.6) * 1.2;

    if (this._body) {
      this._body.setScale(1, 1, 1);
      this._body.setPosition(0, 8 + bodyLift, 0);
      this._body.setRotationFromEuler(0, 0, 0);
    }

    if (this._glow) {
      this._glow.setScale(pulse, pulse, 1);
    }

    if (this._glowOpacity) {
      this._glowOpacity.opacity = 92;
    }

    if (this._trailOpacity) {
      this._trailOpacity.opacity = 0;
    }

    if (this._trail) {
      this._trail.setScale(0.9, 0.85, 1);
      this._trail.setPosition(-24, 8, 0);
    }

    this.updateGroundEffects(0, 0);
  }

  private updateGroundEffects(arc: number, ratio: number) {
    const groundLocalY = -this.node.position.y + 10;

    if (this._shadow) {
      this._shadow.setPosition(0, groundLocalY, 0);
      this._shadow.setScale(1.42 - arc * 0.3, 0.4 - arc * 0.1, 1);
    }

    if (this._shadowOpacity) {
      this._shadowOpacity.opacity = Math.floor(104 - arc * 48);
    }

    if (this._landingRing && this._landingPulse <= 0) {
      this._landingRing.setPosition(0, groundLocalY, 0);
      this._landingRing.setScale(0.5 + ratio * 0.25, 0.18, 1);
    }
  }

  private startLandingPulse() {
    this._landingPulse = 0.24;
    if (this._landingRing) {
      this._landingRing.setPosition(0, -this.node.position.y + 10, 0);
      this._landingRing.setScale(0.55, 0.18, 1);
    }
  }

  private updateLandingPulse(deltaTime: number) {
    if (this._landingPulse <= 0) {
      if (this._landingOpacity) {
        this._landingOpacity.opacity = 0;
      }
      return;
    }

    this._landingPulse = Math.max(0, this._landingPulse - deltaTime);
    const duration = 0.24;
    const progress = 1 - this._landingPulse / duration;

    if (this._landingRing) {
      this._landingRing.setPosition(0, -this.node.position.y + 10, 0);
      this._landingRing.setScale(0.55 + progress * 1.6, 0.18 + progress * 0.08, 1);
    }

    if (this._landingOpacity) {
      this._landingOpacity.opacity = Math.floor((1 - progress) * 180);
    }
  }
}
