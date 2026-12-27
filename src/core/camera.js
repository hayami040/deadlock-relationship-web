// 镜头：世界坐标以画面正中为原点。screen = (world - cam) * k + viewport/2
export class Camera {
  constructor(bounds) {
    this.b = bounds; this.x = 0; this.y = 0; this.k = 1; this.vw = 1; this.vh = 1;
    this.kMin = .1; this.kMax = 2.6; this.anim = null; this.inset = { l: 0, r: 0, t: 0, b: 0 };
    this.vx = 0; this.vy = 0; this.moving = false; this.version = 0;
  }
  resize(w, h) { const keep = this.vw > 1; const r = keep ? this.k / this.fitK() : 1; this.vw = w; this.vh = h; this.kMin = this.fitK() * .92; if (keep) { this.k = this.fitK() * r; } this.clamp(); this.version++; }
  // 可用区域（减去打开的面板）的中心，屏幕坐标
  get cx() { return this.inset.l + (this.vw - this.inset.l - this.inset.r) / 2; }
  get cy() { return this.inset.t + (this.vh - this.inset.t - this.inset.b) / 2; }
  fitK() { const w = this.vw - this.inset.l - this.inset.r, h = this.vh - this.inset.t - this.inset.b; return Math.min(w / this.b.w, h / this.b.h); }
  sx(x) { return (x - this.x) * this.k + this.cx; }
  sy(y) { return (y - this.y) * this.k + this.cy; }
  wx(sx) { return (sx - this.cx) / this.k + this.x; }
  wy(sy) { return (sy - this.cy) / this.k + this.y; }
  zoomAt(sx, sy, f) {
    this.anim = null; const wx = this.wx(sx), wy = this.wy(sy);
    this.k = Math.min(this.kMax, Math.max(this.kMin, this.k * f));
    this.x = wx - (sx - this.cx) / this.k; this.y = wy - (sy - this.cy) / this.k; this.clamp(); this.version++;
  }
  pan(dx, dy) { this.anim = null; this.x -= dx / this.k; this.y -= dy / this.k; this.clamp(); this.version++; }
  clamp() {
    const hw = (this.vw - this.inset.l - this.inset.r) / 2 / this.k, hh = (this.vh - this.inset.t - this.inset.b) / 2 / this.k;
    const mx = Math.max(0, this.b.w / 2 - hw * .6), my = Math.max(0, this.b.h / 2 - hh * .6);
    this.x = Math.min(mx, Math.max(-mx, this.x)); this.y = Math.min(my, Math.max(-my, this.y));
  }
  flyTo(to, ms = 700) {
    const t = { x: to.x ?? this.x, y: to.y ?? this.y, k: Math.min(this.kMax, Math.max(this.kMin, to.k ?? this.k)) };
    if (ms <= 0) { Object.assign(this, t); this.anim = null; this.clamp(); this.version++; return; }
    this.anim = { f: { x: this.x, y: this.y, k: this.k }, t, s: performance.now(), ms };
  }
  home(ms = 700) { this.flyTo({ x: 0, y: 0, k: this.fitK() }, ms); }
  tick(now) {
    if (!this.anim) return false;
    const a = this.anim; let p = Math.min(1, (now - a.s) / a.ms); const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    // 缩放按对数插值，拉近拉远的速度才均匀
    this.k = Math.exp(Math.log(a.f.k) + (Math.log(a.t.k) - Math.log(a.f.k)) * e);
    this.x = a.f.x + (a.t.x - a.f.x) * e; this.y = a.f.y + (a.t.y - a.f.y) * e;
    if (p >= 1) { this.anim = null; this.clamp(); }
    this.version++; return true;
  }
}
