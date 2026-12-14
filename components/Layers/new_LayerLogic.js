import {new_LayerComponent} from './new_LayerComponent.js';

export class LayerLogic{
  #id; #name;
  #group_id; #lock; #visible;

  constructor(id, name = null, group_id = 0, LAYER_MANAGER_EVENTS){
    this.#id = id;
    this.#name = (name==null)?`Layer (${id})`:name;
    this.#visible = true;
    this.#lock = false;
    this.isSelected = false;
    this.#group_id = group_id;
    this.opacity = 100;
    this.isActive = true;
    this.renderPosition = -1;

    this.component = new new_LayerComponent(this.setName, this.setVisible, this.#name, LAYER_MANAGER_EVENTS.DRAG_BEFORE, LAYER_MANAGER_EVENTS.DRAG_AFTER);

    this.component.on(this.component.root, "pointerdown", ()=>{LAYER_MANAGER_EVENTS.layerPointerDown(this.renderPosition);});
  }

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
  











}