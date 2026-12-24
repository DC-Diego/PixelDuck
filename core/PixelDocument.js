import { alphaBlend, mix } from "../Utils/BlendModes.js";
import { toHex, toRGBA } from "../Utils/Conversions.js";

export class PixelDocument {

  #data;

  #activeFrame = 0;
  #activeLayer = 0;

  #frame = null;
  #layer = null;
  #PixelMatrix = null;

  #WIDTH = 0; // cols -> y
  #HEIGHT = 0;

  constructor(data, width, height){
    this.#data = data;
    console.log(data)
    this.#WIDTH = width;
    this.#HEIGHT = height;
    this.#PixelMatrix = new Uint8ClampedArray(this.#WIDTH*this.#HEIGHT*4);
    // this.#reloadRefs();
  }

  getWidth(){
    return this.#WIDTH;
  }
  
  getHeight(){
    return this.#HEIGHT;
  }



  

  #toLinear(m){
    const p = [];
    for(let i = 0 ; i < m.length;i++){
      for(let j = 0 ; j < m[0].length;j++){
        p.push(...toRGBA(m[i][j]));
      }

    }
    return p;
  }


  #setPixelMatrix(layerData){
    if(layerData == null) this.#PixelMatrix = new Uint8ClampedArray(this.#WIDTH*this.#HEIGHT*4);
    else this.#PixelMatrix = layerData.data;

    // console.log(layerData);
    // console.log(new Error().stack);

    // alert("AGAGAG")
    // this.#PixelMatrix

    // console.log(layerData);
    // this.#PixelMatrix = new Uint8ClampedArray(this.#toLinear(layerData));
  }

  getId(x,y){
    return (y*this.#WIDTH + x)*4;

  }

  drawPixel = (x,y,c, isHex = false)=>{
    const rgba = isHex?toRGBA(c):c;
    const id = this.getId(x,y);
    this.#PixelMatrix[id] = rgba[0];
    this.#PixelMatrix[id+1] = rgba[1];
    this.#PixelMatrix[id+2] = rgba[2];
    this.#PixelMatrix[id+3] = rgba[3];
  }

  drawPixelList = (pixels)=>{
    for(let i =0; i < pixels.length;i++){
      const x = pixels[i].x;
      const y = pixels[i].y;
      // pixels[i].before = this.getColor(x,y);
      
      const result = pixels[i].after; 
      this.drawPixel(x,y,result, false);
    }
    // console.log(this.getImageData());
  }


  getColor(x,y){
   
    const id = this.getId(x,y);
    return [this.#PixelMatrix[id],// RR
            this.#PixelMatrix[id+1], // GG
            this.#PixelMatrix[id+2], // BB
            this.#PixelMatrix[id+3]] // AA
  }


  getImageData(){
    return new ImageData(this.#PixelMatrix, this.#WIDTH, this.#HEIGHT)

  }


  setFrameAndLayer(frame_id, layer_id){
    // console.log(this.#PixelMatrix)
    // console.log(this.getImageData());
    if(this.#layer != null) this.#layer.data = this.getImageData();

    this.#activeFrame = frame_id;
    this.#activeLayer = layer_id;

    this.#reloadRefs()
  }

  setActiveFrame(id){
    this.#activeFrame = id;
    this.#reloadRefs();
  }

  setActiveLayer(id){
    // console.log("AAAAAAAAAAA   "+id)
    // console.log(this.#data)
    this.#activeLayer = id;
  }

  getActiveFrame(){
    return this.#activeFrame;
  }

  getActiveLayer(){
    return this.#activeLayer;
  }

  getPixels(){
    return this.#PixelMatrix;
  }

  getActiveFrame_ref(){
    return this.#frame;
  }

  getActiveLayer_ref(){
    return this.#layer;
  }

  getLayersData(){
    return this.#frame.getContent();
  }

  #reloadRefs(){
    // return
    if(this.#activeFrame == -1 || this.#activeLayer == -1) return;
    this.#frame = this.#data.getFrameById(this.#activeFrame);

    this.#layer = this.#frame.getLayer(this.#activeLayer);
    this.#setPixelMatrix(this.#layer.data);
    console.log(this.#layer, this.#frame)
  }
}