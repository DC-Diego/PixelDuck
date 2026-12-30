import { UI_Component } from "../UI/UI_Component.js";

class FrameComponent extends UI_Component{

  #frameState;
  #before
  #after
  #frameTag;
  #TIMELINE_EVENTS = null;


  constructor(frameState, TIMELINE_EVENTS = null){
    super(document.createElement('div'));
    this.root.classList.add("Frame");
    this.root.draggable = 'true';

    this.#frameState = frameState;

    this.#before = document.createElement("div")
    this.#before.classList.add("js-frame-markers");
    this.#before.style.left = '-15%';
    
    this.#after = document.createElement("div")
    this.#after.classList.add("js-frame-markers");
    this.#after.style.right = '-15%';
    
    this.#frameTag = document.createElement("h1");
    
    this.root.appendChild(this.#before);
    this.root.appendChild(this.#frameTag);
    this.root.appendChild(this.#after);

    this.#TIMELINE_EVENTS = TIMELINE_EVENTS;
    
    this.#frameTag.innerText = "FRA: "+this.#frameState.id
    this.on(this.root, 'pointerdown', (e)=>{
      this.#TIMELINE_EVENTS.pointerDown(e, this.#frameState);
      console.log("POINTER DOWN ");
    } );

    this.on(this.root,'dragstart', (e)=>this.#dragStart(e))
    this.on(this.root,'dragover', (e)=> this.#dragover(e));
    this.on(this.root,'dragleave', (e)=> this.#dragleave(e));
    this.on(this.root,'drop', (e)=> this.#drop(e));
    // this.on(this.root,'dragstart', ()=>)


    // frame.addEventListener('dragstart', (e)=>this.#dragStartFrame(e, position));
    // frame.addEventListener('dragend', this.#dragEndFrame)
    // frame.addEventListener('pointerdown', ()=>this.#orchestratorFuncs.updateCurrentFrame(id) );
  /**
   * 
   * 
    BEFORE:
      position: absolute;
      border: 2px red dashed;
      width: 10px;
      height: 100%;
      left: -15%;

    AFTER:
      border: red 2px dashed;
      width: 10px;
      position: absolute;
      height: 100%;
      right: -15%;
   * 
  */
  }

  
  #dragStart(){
    console.log("DRAG START");
  }

  #drop(e){
    if(e.offsetX  <this.root.clientWidth/2){
      console.log(this.#frameState.position)
      this.#TIMELINE_EVENTS.moveFrames(this.#frameState.position)
    } else{
      console.log(this.#frameState.position+1)
      this.#TIMELINE_EVENTS.moveFrames(this.#frameState.position+1)

    } 

  }

  #dragover(e){
    e.preventDefault();
    // e.stopPropagation();
    // console.log(this.root)
    this.root.classList.add("JSDraggingFrame")

  }
  #dragleave(e){
    e.preventDefault();
    e.stopPropagation();
    console.log(e.target)
    if(!this.root.contains(e.target))    this.root.classList.remove("JSDraggingFrame")

  }

  getFrameState(){
    return this.#frameState;
  }

  setActive(v){
    if(v) this.root.classList.add("active");
    else this.root.classList.remove("active");
  }

  setTag(v){
    // return;
    this.#frameTag.innerText = v;
  }

  setSelected(s){
    this.#frameState.isSelected = s;
    if(s){
      this.root.classList.add("selected");
    }else{
      this.root.classList.remove("selected");

    }

  }

}


export {FrameComponent};