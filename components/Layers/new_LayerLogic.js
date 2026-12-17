import { LayerComponent } from "./new_LayerComponent.js";

export class LayerLogic{
  #id; #name;
  #group_id; #lock; #visible;
  #node;
  #LAYER_MANAGER_EVENTS;
  #isSelected;

  #opacity
  constructor(id, name = null, group_id = 0, LAYER_MANAGER_EVENTS){
    this.#id = id;
    this.#name = (name==null)?`Layer ${id}`:name;
    this.#visible = true;
    this.#lock = false;
    this.#isSelected = false;
    this.#group_id = group_id;
    this.#opacity = 100;
    this.isActive = true;

    this.#LAYER_MANAGER_EVENTS = LAYER_MANAGER_EVENTS;

    this.component = new LayerComponent((v)=>this.setName(v), (v)=>this.setVisible(v),(v)=> this.setSelected(v), this.#name, ()=>{this.#DRAG_BELOW()}, ()=>{this.#DRAG_UPPER()});

    this.component.on(this.component.root, "pointerdown", (e)=>{LAYER_MANAGER_EVENTS.layerPointerDown(e,this.#id, true);});
  }


  setOpacity(v){ this.#opacity =v;}
  getOpacity(){ return this.#opacity;}

  setNode(node){ this.#node = node;}
  getNode(){return this.#node;}

  getId(){return this.#id;}


  setName(name){ this.#name = name;}
  getName(){ return this.#name;}

  setVisible(visible){this.#visible = visible;}
  getVisible(){return this.#visible;}

  setLock(lock){this.#lock = lock;}
  getLock(){return this.#lock;}

  setGroup(group_id){
    this.#group_id = group_id;
  }
  getGroup(){
    return this.#group_id;
  }
  
  #DRAG_BELOW(){
    this.#LAYER_MANAGER_EVENTS.DRAG_BELOW(this.#node.parent.id,this.#node.getPosition());

  }

  #DRAG_UPPER(){
    this.#LAYER_MANAGER_EVENTS.DRAG_UPPER(this.#node.parent.id ,this.#node.getPosition()+1);
  }


  setSelected(selected){
    this.#isSelected = selected;
    if(selected) this.component.root.classList.add("selected");
    else this.component.root.classList.remove("selected");
  
  }
  getSelected(){ return this.#isSelected;}





}