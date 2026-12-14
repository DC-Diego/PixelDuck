import { GroupComponent } from "./new_GroupComponent.js";


export class GroupLogic {


  #LAYER_MANAGER_EVENTS;
  
  #node;
  
  constructor(id, name = null, group_id, LAYER_MANAGER_EVENTS){
    this.#id = id;

    this.#LAYER_MANAGER_EVENTS = LAYER_MANAGER_EVENTS;

    this.#name = (name==null)?`Layer (${id})`:name;
    this.#visible = true;
    this.#locked = false;
    this.isSelected = false;
  
    

    this.#group_id = group_id;
    this.opacity = 100;
    this.isActive = true;
    this.component = new GroupComponent(this.#name, this.setName, this.setVisible, this.setLocked, this.setSelected, this.#DRAG_BELOW, this.#DRAG_UPPER);
  
  }

  setNode(node){ this.#node = node;}

  setName(name){this.#name = name;}
  getName(){ return this.#name;}

  setVisible(visible){
    this.#visible = visible; 
  
  }
  getVisible(){ return this.#visible;}

  setLocked(locked){this.#locked = locked;}
  getLocked(){ return this.#locked;}

  setSelected(selected){this.isSelected = selected;}
  getSelected(){ return this.isSelected;}


  #DRAG_BELOW(){
    this.#LAYER_MANAGER_EVENTS.DRAG_BELOW(this.#node.getPosition());

  }

  #DRAG_UPPER(){

    this.LAYER_MANAGER_EVENTS.DRAG_UPPER(this.#node.getPosition()+1);
  }








}