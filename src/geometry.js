export class Box {
    x; y; w; h; angle;

    constructor(x, y, w, h, angle) {
        this.setPosition(x, y);
        this.setSize(w, h);
        this.setAngle(angle);
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }
    setSize(w, h) {
        this.w = w;
        this.h = h;
    }
    setAngle(angle) {
        this.angle = angle;
    }

}