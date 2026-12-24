export class Render{

  canvasListEnum = Object.freeze({
    BEFORE: 0,
    CURRENT: 1,
    AFTER: 2,
    ONION_BEFORE: 3,
    ONION_NEXT: 4
  });  
  
  #canvasList = [null, null, null, null, null];

  #CANVAS_BUFFER;

  constructor(beforeCanvas, currentCanvas, afterCanvas, onion_beforeCanvas, onion_nextCanvas){
    this.#canvasList[0] = beforeCanvas;
    this.#canvasList[1] = currentCanvas;
    this.#canvasList[2] = afterCanvas;
    this.#canvasList[3] = onion_beforeCanvas;
    this.#canvasList[4] = onion_nextCanvas;

        
  }

  
  renderPixelList=(pixelList, color, canvasId, modifyData = ()=>{})=>{
    for (let i = 0; i < pixelList.length; i++) {
      const e = pixelList[i];
      // modifyData(e.x, e.y, color);
      if(color==null){
        this.#canvasList[canvasId].erase(e.x, e.y);
      }else{
        this.#canvasList[canvasId].draw(e.x, e.y, color);
      }
    }

  }

  renderData(data, canvasId){
    this.#canvasList[canvasId].putImage(data);

  }


  imageDataBuffer(imageData){
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = imageData.width;
    tempCanvas.height = imageData.height;

    const tempCtx = tempCanvas.getContext("2d");

    tempCtx.putImageData(imageData, 0, 0);
    return tempCanvas;
  }


  clearAllLayers(){
    for (let i = 0; i < 5; i++) {
      const element = this.#canvasList[i];
      element.clearCanvas();
      
    }

  }

  renderLayers(orderList, dataList, activeLayer){
    let canvasId = this.canvasListEnum.BEFORE;
    console.log(orderList)
    console.log(dataList)
    console.log(activeLayer)
    this.clearAllLayers();
    
    for (let i = 0; i < orderList.length; i++) {
      if(orderList[i].isLayer === false) continue;
      const id = orderList[i].id;     
      const e = dataList[id];
      if(e.data == null) continue;
      if(id == activeLayer){ 
        canvasId = this.canvasListEnum.CURRENT;
        console.log("CHANGE TO CURRENT")
      } else if (canvasId == 1 && id != activeLayer){
        canvasId = this.canvasListEnum.AFTER; 
        console.log("CHANGE TO AFTER")};
      this.#canvasList[canvasId].drawImage(this.imageDataBuffer(e.data),0,0);
      console.log("RENDER: ",canvasId, id)
    }


  }



}