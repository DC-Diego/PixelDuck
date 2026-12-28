
class Orchestrator {

  constructor(stateManager) {
    this.stateManager = stateManager;
    
  
  }

  
  updateCanvasProperties = (v)=>{
    this.stateManager.setState({canvasProperties: v});
    console.log(v)
  }
  updateTotalLayers = (v)=>{
    this.stateManager.setState({totalLayers: v});
    console.log(v, "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA")
  }

  updateActiveAndTotal = (id, total)=>{
    console.log(total)
    this.stateManager.setState({activeLayer: id, totalLayers: total});
  }

  updateActiveLayer = (v)=>{
    this.stateManager.setState({activeLayer: v});
    console.log(v)
  }


  updateFPS = (v)=>{
    this.stateManager.setState({fps: v});
  }

  updateSpeed = (v)=>{
    this.stateManager.setState({speed: v});
  }

  updateLoopingType = (v)=>{
    this.stateManager.setState({loopingType: v});
  }

  updateTotalFrames = (v)=>{
    this.stateManager.setState({totalFrames: v});
  }

  updateCurrentFrame = (v)=>{
    this.stateManager.setState({currentFrame: v});
  }

  updateCurrentFrameAndTotalFrame = (v,t)=>{
    this.stateManager.setState({currentFrame: v, totalFrames: t});

  }

  updateStartFrame = (v)=>{
    const e = this.stateManager.getState().endFrame;
    if(v > e){
      this.stateManager.setState({startFrame: v, endFrame: v});
    }
    this.stateManager.setState({startFrame: v});
  }
  updateEndFrame = (v)=>{
    const s = this.stateManager.getState().startFrame;
    if(v < s){
      this.stateManager.setState({startFrame: v, endFrame: v});
    }
    this.stateManager.setState({endFrame: v});
  }

}


export {Orchestrator}

