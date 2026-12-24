import { UI_Component } from "./UI/UI_Component.js";


export class Canvas extends UI_Component{

  #context; #isLocked = false; #color = "#000000";
  #tools;

  #WIDTH;
  #HEIGHT;

  isDraw = true;
  isPressing = false;

  constructor(width, height, lock, tools, extra = null){
    super(document.createElement("canvas"));
    this.root.classList.add("canvas_js");
    this.root.classList.add(extra);
    this.root.width = width;
    this.root.height = height;
    // this.root.style.imageRendering = "pixelated";
    
    this.#WIDTH = width;
    this.#HEIGHT = height;

    this.root.style.width = width+"px";
    this.root.style.height = height+"px";
    this.root.style.scale = 10;
    
    this.#tools = tools;
    this.#context = this.root.getContext("2d");
    
    this.#context.imageSmoothingEnabled = false;;

    this.on(this.root, "pointerdown", (e)=>{
      this.root.setPointerCapture(e.pointerId);
      this.isPressing = true;
      const x = this.#normalizeX(Math.floor(e.offsetX));
      const y = this.#normalizeY(Math.floor(e.offsetY));
      tools.pointerDown(x, y, this); 
    });
    this.on(this.root, "pointermove", (e)=>{
      if(this.isPressing){
        const x = this.#normalizeX(Math.floor(e.offsetX));
        const y = this.#normalizeY(Math.floor(e.offsetY));
        // if(x != undefined && y != undefined){
        tools.pointerMove(x, y, this);

        // }else{
        //   tools.pointerOut(x, y, this);
        // }
      }
    });
    this.on(this.root, "pointerup", (e)=>{
      this.isPressing = false; 
      const x = this.#normalizeX(Math.floor(e.offsetX));
      const y = this.#normalizeY(Math.floor(e.offsetY));
      tools.pointerUp(x, y, this);
    });
    this.on(this.root, "pointerout", (e)=>{
      if(this.isPressing){
        this.isPressing = false;
        const x = this.#normalizeX(Math.floor(e.offsetX));
        const y = this.#normalizeY(Math.floor(e.offsetY));
        if(x != undefined && y != undefined){
          tools.pointerOut(x, y, this);
        }
      }
    });
    this.setLocked(lock);
  }

  setColor = (color)=>{
    this.#color = color;
  }

  TEMPORARY_MANAGECLICK = (e)=>{
    if(this.isPressing == false) return
    if(this.isDraw){
      this.draw(this.#normalizeX(Math.floor(e.offsetX)), this.#normalizeY(Math.floor(e.offsetY)), this.#color);
    }else{
      this.erase(this.#normalizeX(Math.floor(e.offsetX)), this.#normalizeY(Math.floor(e.offsetY)))
    }

  }

  #normalizeX=(x)=>{
    if(x<0) return 0;
    if(x>=this.root.width) return this.root.width-1;
    return x;
  }
  #normalizeY=(y)=>{
    if(y<0) return 0;
    if(y>=this.root.height) return this.root.height-1;
    return y;
  }

  setLocked = (v)=>{
    if(v){
      this.root.classList.add("canvas-locked");
    }else{
      this.root.classList.remove("canvas-locked");
    }
    this.#isLocked = v;
  }

  getLocked = ()=>{
    return this.#isLocked;
  }

  putImage = (data)=>{
    this.#context.putImageData(data,0,0);
  }

  drawImage(image, x,y){
    this.#context.drawImage(image,x,y);


  }


  draw = (x, y, c = "#000000")=>{
    if(x < 0 || y < 0){
      throw console.error("Error, X and Y must be higher than zero: x: "+x+" y: "+y);

    } 


    this.#context.beginPath();
    this.#context.rect(x,y,1,1);
    this.#context.fillStyle = c;
    this.#context.fill();
    this.#context.closePath();


  }
  erase = (x, y)=>{
    this.#context.beginPath();
    this.#context.clearRect(x,y,1,1);
    this.#context.closePath();
  }

  clearCanvas(){
    this.#context.clearRect(0,0, this.#WIDTH, this.#HEIGHT);

  }



} 


