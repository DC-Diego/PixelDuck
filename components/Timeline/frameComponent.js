import { UI_Component } from "../UI/UI_Component.js";

class FrameComponent extends UI_Component{

  #frameState;
  constructor(frameState, TIMELINE_EVENTS = null){
    super(document.createElement('div'));
    this.root.classList.add("Frame");
    this.#frameState = frameState;

    // this.on(this.root,'dragstart', (e)=>TIMELINE_EVENTS.dragstart(e))
    // this.on(this.root,'dragstart', ()=>)
    // this.on(this.root,'dragstart', ()=>)


    // frame.addEventListener('dragstart', (e)=>this.#dragStartFrame(e, position));
    // frame.addEventListener('dragend', this.#dragEndFrame)
    // frame.addEventListener('pointerdown', ()=>this.#orchestratorFuncs.updateCurrentFrame(id) );
  
  }

  getFrameState(){
    return this.#frameState;
  }

  setActive(v){
    if(v) this.root.classList.add("active");
    else this.root.classList.remove("active");
  }



}


export {FrameComponent};