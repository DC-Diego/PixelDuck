

import { UI_Component } from '../UI/UI_Component.js';
import { FrameComponent } from './frameComponent.js';

class New_Timeline extends UI_Component{


  static #SHIFT_PRESSED = false;
  static #CTRL_PRESSED = false;

  #Frames_list = [];
  #Frames_state = [];
  #properties = {
    loopingType: 0,
    FPS: 24,
    playSpeed: 1, 
    onion_skin: null,
    currentFrame: 0,
    start_frame: 0,
    end_frame: 0
  }

  #CALLBACKS = null;

  constructor(root, frameArea, CALLBACKS){
    super(root);

    this.#CALLBACKS = CALLBACKS;
    this.on(document, "keydown", New_Timeline.#documentKey);
    this.on(document, "keyup", New_Timeline.#documentKey);
  }

 
  setCurrentFrame(frame){
    this.#properties.currentFrame = frame;
    
    this.deselectAllFrames();
    const frameState = this.#Frames_list[frame].getFrameState();
    frameState.isSelected = true;
    this.#Frames_list[frame].setActive(true);
  }

  createFrames = (position, id)=>{
    const frameState = {
      id: id,
      isSelected: true,
      position: this.#properties.currentFrame+1,
    }

    this.#Frames_state.push(frameState);
    const frame = new FrameComponent(frameState, 
        {
          pointerDown: (e, frameState)=>this.#framePointerDown(e,frameState)
        
        });
    this.#Frames_list.push(frame);
    
  }

  #framePointerDown(e, frameState){
    e.stopPropagation()
    if(New_Timeline.#SHIFT_PRESSED){
      // SELECIONAR DO ULTIMO SELECIONADO, ATÉ ESSA

    }else if(New_Timeline.#CTRL_PRESSED){
      frameState.isSelected = !frameState.isSelected;
      this.#Frames_list[frameState.id].setActive(frameState.isSelected);
      
      // this.#LAST_SELECTED = position;
      
    }else{
      this.#CALLBACKS.updateCurrentFrame(frameState.id);
      // chamará de volta via stateManager notify o this.setCurrentFrame
    }

  }




  getSelectedFrames(){
    const result = [];
    for (let i = 0; i < this.#Frames_state.length; i++) {
      const frame = this.#Frames_state[i];
      if(frame.isSelected) result.push(frame);
    }
    return result;
  }

  deselectAllFrames(){
    for (let i = 0; i < this.#Frames_state.length; i++) {
      this.#Frames_state[i].isSelected = false;
    }

  }


  static #documentKey = (e)=>{
    switch (e.key) {
      case 'Shift':
        e.preventDefault()
        New_Timeline.#SHIFT_PRESSED = (e.type=="keydown")?true:false;
        break;
      case 'Control':
        New_Timeline.#CTRL_PRESSED = (e.type=="keydown")?true:false;
        break;
    
      default:
        break;
    }

  }


}