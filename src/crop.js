export class Crop {
    static nextId = 0;
    constructor(box, id=-1, highlighted=false, downloadImg=null) {
        if (id == -1) {
            this.id = Crop.nextId++;
        } else {
            this.id = id;
        }
        this.box = box;
        this.highlighted = false;
        this.downloadImg = null;
    }
    
    async updateDownload(sourceImg) {
        const offscreenCanvas = new OffscreenCanvas(this.box.w, this.box.h);
        const ctx = offscreenCanvas.getContext('2d');

        ctx.fillStyle = "#FFF";
        ctx.fillRect(0, 0, this.box.w, this.box.h);

        ctx.rotate(-this.box.angle);
        ctx.translate(-this.box.x, -this.box.y);

        ctx.drawImage(sourceImg);

        this.downloadImg = await offscreenCanvas.convertToBlob();
        return this.downloadImg;
    }

}