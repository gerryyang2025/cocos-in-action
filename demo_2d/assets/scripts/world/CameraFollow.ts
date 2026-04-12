import { _decorator, Component, Node } from 'cc';
import { CAMERA_FOLLOW_RATIO, CAMERA_LERP_SPEED } from '../core/GameDefine';

const { ccclass } = _decorator;

@ccclass('CameraFollow')
export class CameraFollow extends Component {
  private _target: Node | null = null;
  private _baseX = 0;
  private _baseY = 0;
  private _viewportWidth = 960;
  private _currentOffset = 0;

  public initializeFollow(target: Node, baseX: number, baseY: number, viewportWidth: number) {
    this._target = target;
    this._baseX = baseX;
    this._baseY = baseY;
    this._viewportWidth = viewportWidth;
    this.resetFollow();
  }

  public resetFollow() {
    this._currentOffset = 0;
    this.node.setPosition(this._baseX, this._baseY, 0);
  }

  update(deltaTime: number) {
    if (!this._target) {
      return;
    }

    const threshold = this._viewportWidth * CAMERA_FOLLOW_RATIO;
    const desiredOffset = Math.max(0, this._target.position.x - threshold);
    const lerp = Math.min(1, deltaTime * CAMERA_LERP_SPEED);

    this._currentOffset += (desiredOffset - this._currentOffset) * lerp;
    this.node.setPosition(this._baseX - this._currentOffset, this._baseY, 0);
  }
}
