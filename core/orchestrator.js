
class Orchestrator {

  #state_buffer = null;
  constructor(stateManager) {
    this.stateManager = stateManager;
    
  
  }

  commit(){
    if(this.#state_buffer !== null){
      this.stateManager.setState(this.#state_buffer);
      this.#state_buffer = null;
    }
  }

  #stageState(actions){
    this.#state_buffer = {...this.#state_buffer, ...actions};
  }
  

  updateCanvasProperties = (v)=>{
    this.#stageState({canvasProperties: v});
  }
  updateTotalLayers = (v)=>{
    this.#stageState({totalLayers: v});
  }

  updateActiveAndTotal = (id, total)=>{
    this.#stageState({activeLayer: id, totalLayers: total});
  }

  updateActiveLayer = (v)=>{
    this.#stageState({activeLayer: v});
  }


  updateFPS = (v)=>{

    this.#stageState({fps: v});
  }

  updateSpeed = (v)=>{

    this.#stageState({speed: v});
  }

  updateLoopingType = (v)=>{
    this.#stageState({loopingType: v});
  }

  updateTotalFrames = (v)=>{
    this.#stageState({totalFrames: v});
  }

  updateCurrentFrame = (v)=>{
    this.#stageState({currentFrame: v});

  }

  updateCurrentFrameAndTotalFrame = (v,t)=>{
    this.#stageState({currentFrame: v, totalFrames: t});

  }

  updateStartFrame = (v)=>{
    const e = this.stateManager.getState().endFrame;
    if(v > e){
      this.#stageState({startFrame: v, endFrame: v});
    }
    this.#stageState({startFrame: v});
  }

  updateEndFrame = (v)=>{
    const s = this.stateManager.getState().startFrame;
    if(v < s){
      this.#stageState({startFrame: v, endFrame: v});
    }
    this.#stageState({endFrame: v});
  }

}


export {Orchestrator}

