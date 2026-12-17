import { GroupComponent } from "./new_GroupComponent.js";


export class GroupLogic {

  #LAYER_MANAGER_EVENTS;
  #id;
  #node;
  #name; #visible; #locked;
  #isSelected;
  #opacity;
  constructor(id, name = null, group_id, LAYER_MANAGER_EVENTS){
    this.#id = id;

    this.#LAYER_MANAGER_EVENTS = LAYER_MANAGER_EVENTS;

    this.#name = (name===null)?`Group (${id})`:name;
    this.#visible = true;
    this.#locked = false;
    this.#isSelected = false;
   
    

    // this.#group_id = group_id;
    this.#opacity = 100;
    this.isActive = true;
    this.component = new GroupComponent(this.#name, (name)=>this.setName(name), (v)=>this.setVisible(v), (v)=>this.setLocked(v), this.setSelected, ()=>{this.#DRAG_BELOW()}, ()=>{this.#DRAG_UPPER()}, ()=>{this.#DROP()});
    this.component.on(this.component.root, "pointerdown", (e)=>{LAYER_MANAGER_EVENTS.groupPointerDown(e,this.#id, false);});
  
  }
  getId(){return this.#id;}

  setNode(node){ this.#node = node;}
  getNode(){return this.#node;}

  setOpacity(v){ this.#opacity =v;}
  getOpacity(){ return this.#opacity;}


  getGroup(){return this.#node.parent.id}

  setName(name){this.#name = name;}
  getName(){ return this.#name;}

  setVisible(visible){
    this.#visible = visible; 
  
  }
  getVisible(){ return this.#visible;}

  setLocked(locked){this.#locked = locked;}
  getLocked(){ return this.#locked;}

  setSelected(selected){
    this.#isSelected = selected;
    if(selected) this.component.root.classList.add("selected");
    else this.component.root.classList.remove("selected");
  
  }
  getSelected(){ return this.#isSelected;}

  #DRAG_BELOW(){
    this.#LAYER_MANAGER_EVENTS.DRAG_BELOW(this.#node.parent.id,this.#node.getPosition());

  }

  #DRAG_UPPER(){

    this.#LAYER_MANAGER_EVENTS.DRAG_UPPER(this.#node.parent.id,this.#node.getPosition()+1);
  }
  
  #DROP(){
    this.#LAYER_MANAGER_EVENTS.DROP(this.#node.id, this.#node.getChildren().length);
    
    console.log("HELLO")

  }







}