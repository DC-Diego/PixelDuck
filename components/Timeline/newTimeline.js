

import { UI_Component } from '../UI/UI_Component.js';
import { FrameComponent } from './frameComponent.js';

export class New_Timeline extends UI_Component{


  static #SHIFT_PRESSED = false;
  static #CTRL_PRESSED = false;

  #FramesArea = null;
  #Frames_list = [];
  #Frames_state = [];

  #LayoutProperties = {
    WIDTH: document.body.clientWidth,
    FRAME_WIDTH: 120,
    FRAME_GAP:6,
  }
  #properties = {
    loopingType: 0,
    FPS: 24,
    playSpeed: 1, 
    onion_skin: null,
    currentFrame: 0,
    start_frame: 0,
    end_frame: 0
  }

  #activeID= 0;
  #CALLBACKS = null;

  constructor(root, frameArea, CALLBACKS){
    super(root);

    this.#FramesArea = frameArea;
    this.#CALLBACKS = CALLBACKS;
    this.on(document, "keydown", New_Timeline.#documentKey);
    this.on(document, "keyup", New_Timeline.#documentKey);
  }

 
  setCurrentFrame(frame){
    this.#Frames_list[this.#activeID].setActive(false);
    if(frame > this.#Frames_state.length-1) frame = this.#Frames_state.length-1;
    this.#properties.currentFrame = frame;
    this.deselectAllFrames();
    // const frameState = this.#Frames_list[frame].getFrameState();
    // frameState.isSelected = true;
    const id = this.#Frames_state[frame].id;
    this.#activeID = id;

    this.#Frames_list[id].setActive(true);
    this.#Frames_list[id].setSelected(true);
    this.centerScroll();
    return id;
  }



  #crFrame(position, id){
    const frameState = {
      id: id,
      isSelected: false,
      position: position,
    }

    // this.#Frames_state.push(frameState);
    this.#Frames_state.splice(position,0,frameState);
    const frame = new FrameComponent(frameState, 
        {
          pointerDown: (e, frameState, pointerUP)=>this.#framePointerDown(e,frameState, pointerUP),
          moveFrames: (position)=>this.moveFrames(position)
        });
    this.#Frames_list.push(frame);
    return frame;
  }

  createFrames = (position, id)=>{
    
    const frame = this.#crFrame( position,id);
    this.solveFramePositions();
    return frame;
    // return this.#crFrame( this.#properties.currentFrame+1,id)

  }

  #framePointerDown(e, frameState, pointerUp){
    e.stopPropagation()
    if(New_Timeline.#SHIFT_PRESSED && !pointerUp){
      // SELECIONAR DO ULTIMO SELECIONADO, ATÉ ESSA

    }else if(New_Timeline.#CTRL_PRESSED && !pointerUp){
      const frame = this.#Frames_list[frameState.id]; 
      frame.setSelected(!frameState.isSelected);
      
      // this.#LAST_SELECTED = position;
      
    }else{
      if(!pointerUp){
        this.#CALLBACKS.updateCurrentFrame(frameState.position);
      }else{
        this.#CALLBACKS.commit();
      }       // chamará de volta via stateManager notify o this.setCurrentFrame
    }

  }


  duplicateFrame(duplicationFunction){
    const selected = this.getSelectedFrames();
    this.deselectAllFrames();
    const result = [];
    for (let i = selected.length-1; i >=0 ; i--) {
      const frameState = selected[i];
      const newId = duplicationFunction(frameState.position,frameState.id);
      const dup_frame = this.#crFrame( frameState.position+1, newId);
      result.push(dup_frame.getFrameState());
    }
    this.solveFramePositions();
    return result;
  }

  removeFrame(){
    const selected = this.getSelectedFrames();
    this.deselectAllFrames();
    const result = []; 
    for (let i = selected.length-1; i >=0 ; i--) {
      const frameState = selected[i];
      const rem_frame = this.#Frames_state.splice(frameState.position,1)[0];
      result.push(rem_frame);
    }
    this.solveFramePositions();
    return result;
  }

  moveFrames(destiny){
    const selected = this.getSelectedFrames();
    const result = [];
    
    const activeFrame = this.#Frames_list[this.#Frames_state[this.#properties.currentFrame].id];
    const start =selected.length-1; 
    for(let i = start ; i >= 0;i--){
      const frameState = selected[i];
      const action = {
        frameState: frameState,
        before: frameState.position,
        after: destiny
      };
      this.#Frames_state[frameState.position] = null;
      result.push(action);
    }
    for(let i = start ; i >= 0;i--){
      const frameState = selected[i];
      this.#Frames_state.splice(destiny,0,frameState);
    }
    this.solveFramePositions();
    this.#CALLBACKS.updateCurrentFrame(activeFrame.getFrameState().position);
    this.#CALLBACKS.commit();
    this.renderFrames()
    return result;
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
      this.#Frames_list[this.#Frames_state[i].id].setSelected(false);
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
  setStartFrame(v){
    this.#properties.start_frame = v;
  }
  setEndFrame(v){
    this.#properties.end_frame = v;
  }

  setLoopingType(v){
    this.#properties.loopingType = v;

  }

  renderFrames = ()=>{
    this.#FramesArea.innerHTML="";
    for(let i = 0; i <this.#Frames_state.length;i++){
      const frame= this.#Frames_list[ this.#Frames_state[i].id ];
      frame.setTag(this.#Frames_state[i].id);
      this.#FramesArea.appendChild(frame.root);
      frame.draggable = 'true';
    }
  }

  
  vel = 1;
  animation = ()=>{
    switch (this.#properties.loopingType) {
      case 0: //"Play once"
        if(this.#properties.currentFrame >= this.#properties.end_frame) {
          return
          
        }
        break;
      case 1: //"Playback"
        if(this.#properties.currentFrame >= this.#properties.end_frame){
          this.#CALLBACKS.updateCurrentFrame(this.#properties.start_frame);
          this.#CALLBACKS.commit();
          return;
        }


        break;
      case 2: //"Ping-Pong"
        if(this.#properties.end_frame == this.#properties.start_frame)   return
        else if(this.#properties.currentFrame +this.vel> this.#properties.end_frame || this.#properties.currentFrame+this.vel < this.#properties.start_frame) {
          this.vel *=-1;
        }
        break;
            
      default:
        break;
    }
    this.#CALLBACKS.updateCurrentFrame(this.#properties.currentFrame<this.#properties.start_frame?this.#properties.start_frame:this.#properties.currentFrame+this.vel);
    this.#CALLBACKS.commit();
  }

  solveFramePositions(){
    for (let i = 0; i < this.#Frames_state.length; i++) {
      while(i < this.#Frames_state.length && this.#Frames_state[i] === null){
        this.#Frames_state.splice(i,1);
      }
      if(i >= this.#Frames_state.length) break;
        
      this.#Frames_state[i].position = i;
    }
  }

  centerScroll(){
    const {FRAME_GAP, FRAME_WIDTH, WIDTH} = this.#LayoutProperties; 
    const frameSize = 2*FRAME_GAP+FRAME_WIDTH;
    this.root.scrollTo(frameSize*this.#activeID-0.5*(WIDTH-frameSize+FRAME_GAP),0)

  }
  setFrameContainerWidth = (totalFrames)=>{
    const { FRAME_WIDTH, FRAME_GAP } =  this.#LayoutProperties;
    this.#FramesArea.style.minWidth = `${(FRAME_WIDTH+FRAME_GAP*2)*totalFrames}px`;
    this.#FramesArea.style.maxWidth = `${(FRAME_WIDTH+FRAME_GAP*2)*totalFrames}px`;
   
  }
}