import {Frame} from '../components/Frame.js';

class Data{

  static #frameQtd = 0; // quantidade real de frames
  #frameData = [];
  #renderableFrames = [];
  
  // MELHOR CANDIDATO para CONTROLLER GERAL: History, Timeline, Layers, ActiveLayerMatrix, Render, Tool

  constructor(){
    // this.newFrame(0);
  }

  getFrameById(id){
    return this.#frameData[id];
    const position = this.#renderableFrames[id].position;

    return this.#frameData[position];

  }
  getFrameData(id){
    return this.#frameData[id].getContent()
    // console.log(this.#frameData)
    return this.getFrameById(id).getContent();

  }


  getPosition(pos){
    return this.#renderableFrames[pos].position;
  }

  removeFrame(position){
    this.#renderableFrames[position].isRenderable = false;
    return position;
  }

  duplicateFrame(position, dup_id ,totalLayers){
    const id = this.newFrame(position, totalLayers);
    this.#frameData[id].setContent( this.duplicateFrameContent(this.#frameData[dup_id].getContent()) );
    return id;
  }

  duplicateFrameContent(content){
    const s =[] 
    for (let i = 0; i < content.length; i++) {
      const info = content[i];
      let img2 = null;
      if(info.data !== null){
        img2 = new ImageData(
          info.data.data.slice(),
          info.data.width,
          info.data.height
        );
      } 
      
      s.push({
        left: info.left,
        top: info.top,
        data: img2
      });
    }
    return s;
  }
      
      
      
  newFrame(position, totalLayers){
    const id = Data.#frameQtd;
    const frame = new Frame(id, totalLayers);
    this.#frameData.push(frame);
    Data.#frameQtd++;
    this.#renderableFrames.splice(position, 0, {  position: id, isRenderable: true});
    return id;
  }

  // removeFrame(id){
  //   this.#renderableFrames[id].isRenderable = false;
  // }


  newLayer(){
    for(let i =0;i < this.#frameData.length; i++){
      const frame = this.#frameData[i];
      frame.newLayer();
    }
  }
  
  duplicateLayer = (position)=>{
    // return
    for(let i =0;i < this.#frameData.length; i++){
      const frame = this.#frameData[i];
      frame.duplicateLayer(position);
    }
  }


  reorder=(target, destiny)=>{
    // console.log(target, destiny, this.#renderableFrames)
    const item = this.#renderableFrames.splice(target,1)[0];
    this.#renderableFrames.splice(destiny,0, item);

  }


}

export {Data};