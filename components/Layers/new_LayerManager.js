import { UI_Component } from "../UI/UI_Component.js";
import { LayerTree } from "./LayerTree.js";
import { LayerLogic } from "./new_LayerLogic.js"
import { TreeNode } from "./TreeNode.js";
import { GroupLogic } from "./new_GroupLogic.js";

export class new_LayerManager extends UI_Component{


  #LayerTree = null;

  #Layers_list = [];
  #Groups_list = [null];
  #Render_layers = [];


  static #SHIFT_PRESSED = false;
  static #CTRL_PRESSED = false;

  #ORCHESTRATOR_EVENTS;

  #ACTIVE_LAYER = -1;
  #ACTIVE_GROUP = -1;
  #LAST_SELECTED = -1;

  #activeLayers = 0;

  #LAYER_FUNCTIONS = {
    layerPointerDown: (e,i, isLayer)=>{this.PointerDownHandler(e,i,isLayer)},
    DRAG_BELOW: (destiny, position)=>{this.moveLayers(destiny, position)}, 
    DRAG_UPPER: (destiny, position)=>{this.moveLayers(destiny, position)}
  };
  #GROUP_FUNCTIONS = {
    DRAG_BELOW: (destiny, position)=>{this.moveLayers(destiny, position)}, 
    DRAG_UPPER: (destiny, position)=>{this.moveLayers(destiny, position)},
    DROP: (destiny, position)=>{this.moveLayers(destiny, position)},
    groupPointerDown:  (e,i, isLayer)=>{this.PointerDownHandler(e,i, isLayer)}
  };

  constructor(layersArea, ORCHESTRATOR_EVENTS){
    super(layersArea);
    this.#ORCHESTRATOR_EVENTS = ORCHESTRATOR_EVENTS;
    this.#LayerTree = new LayerTree();

    layersArea.draggable = true;
    console.log(layersArea, this.root)
    this.on(layersArea, "dragover", (e) => {e.preventDefault(); });
    this.on(layersArea, "drop", (e)=>{ this.moveLayers(0,0); } );
    this.on(document, "keydown", new_LayerManager.#documentKey);
    this.on(document, "keyup", new_LayerManager.#documentKey);
  }


  static #documentKey = (e)=>{
    switch (e.key) {
      case 'Shift':
        e.preventDefault()
        new_LayerManager.#SHIFT_PRESSED = (e.type=="keydown")?true:false;
        break;
      case 'Control':
        new_LayerManager.#CTRL_PRESSED = (e.type=="keydown")?true:false;
        break;
    
      default:
        break;
    }

  }

  setActiveLayer(i){
    console.log(this.#ACTIVE_LAYER, i);
    if(this.#ACTIVE_LAYER != -1) this.#Layers_list[this.#ACTIVE_LAYER].component.root?.classList.remove('active');
    this.#ACTIVE_LAYER = i;
    if(i != -1){
      this.deselectAllNodes();
      this.#Layers_list[i].component.root.classList.add('active');
      this.#Layers_list[i].setSelected(true);
    }    
  }


  PointerDownHandler(e, position, isLayer){
    e.stopPropagation()
    if(new_LayerManager.#SHIFT_PRESSED){
      // SELECIONAR DO ULTIMO SELECIONADO, ATÉ ESSA

    }else if(new_LayerManager.#CTRL_PRESSED){
      if(isLayer) this.#Layers_list[position].setSelected(!this.#Layers_list[position].getSelected()) 
      else this.#Groups_list[position].setSelected(!this.#Groups_list[position].getSelected())
      this.#LAST_SELECTED = position;

    }else{
      this.deselectAllNodes();
      if(isLayer){
        this.layerPointerDown(position);
      }else{
        this.groupPointerDown(position);
      }
    }

  }


  groupPointerDown(position){
    this.#Groups_list[position].setSelected(true);
    this.#ACTIVE_GROUP = position;
    console.log("GR: ", position)
    this.#ORCHESTRATOR_EVENTS.updateActiveLayer(-1);
  }

  layerPointerDown(position){
    this.#ORCHESTRATOR_EVENTS.updateActiveLayer(position);
  }



  moveLayers(destiny_group, position){
    const list = this.getSelectedNodes();
    const groupStack = [];
    for(let i =0; i < list.length;i++){
      const node = list[i];

      while(groupStack.length > 0 && groupStack[groupStack.length-1] != node.parent.id){
        groupStack.pop();

      }
      if(groupStack.length > 0) {
        if(!node.isLayer){
          groupStack.push(node.id);
        }
        continue;
      }
      this.#LayerTree.moveNode(node.id, node.isLayer, node.parent.id, destiny_group, position);

      if(!node.isLayer){
        groupStack.push(node.id);
      }
    }
    this.render();



  }



  #crGroup(){
    const newGroup = new GroupLogic(this.#Groups_list.length, undefined, 0, this.#GROUP_FUNCTIONS);
    this.#Groups_list.push(newGroup);

    return newGroup;


  }

  #crLayer(){
    const layer = new LayerLogic(this.#Layers_list.length, null, 0, this.#LAYER_FUNCTIONS);
    
    this.#Layers_list.push(layer);
    
    let node;
    if(this.#activeLayers == 0){
      node = this.#LayerTree.insert(layer.getId(),true, layer.getGroup());
    }else{
      const i = this.#ACTIVE_LAYER == -1?0:this.#ACTIVE_LAYER;
      const position = this.#Layers_list[i].getNode().getPosition();
      layer.setGroup(this.#Layers_list[i].getNode().parent.id);
      node = this.#LayerTree.insertAt(layer.getId(),true, layer.getGroup(), position+1);
    } 

    layer.setNode(node);
    this.#activeLayers++;
    return layer;
  }

  createLayer(){
    const layer = this.#crLayer();
    return layer;
  }

  groupSelected(){
    const list = this.getSelectedNodes();

    const group = this.#crGroup();
    // const nodeGroup = new TreeNode(group.getId(),false, 0);
    const nodeGroup = this.#LayerTree.insert(group.getId(), false, 0);


    group.setNode(nodeGroup);

    this.moveLayers(group.getId(),0);


    // for(let i =0; i < list.length;i++){
    //   const node = list[i];
    //   this.#LayerTree.moveNode(node.id, node.isLayer, node.parent.id, group.getId(), i)
    //   // nodeGroup.appendChildren([node]);


    // }


  }



  #dpGroup(id){
    const original = this.#Groups_list[id];
    const newGroup = new GroupLogic(this.#Groups_list.length, `${original.getName()} (copy)`, original.getGroup(), this.#GROUP_FUNCTIONS);
    
   
    this.#Groups_list.push(newGroup);

    return newGroup;
    
  }
  #dpLayer(id){
    const original = this.#Layers_list[id];
    const newLayer = new LayerLogic(this.#Layers_list.length, `${original.getName()} (copy)`  , original.getGroup(), this.#LAYER_FUNCTIONS);

    this.#Layers_list.push(newLayer);
    this.#activeLayers++;
    return newLayer;

  }

  duplicateSelected(duplicateLayerFunc){
    const list = this.getSelectedNodes();
    const groupStack = [];
    for(let i =0; i < list.length;i++){
      const node = list[i];
      while(groupStack.length > 0 && groupStack[groupStack.length-1].old != node.parent.id){
        groupStack.pop();
      }
      const group_id = groupStack.length==0? node.parent.id: groupStack[groupStack.length-1].new;


      if(node.isLayer){
        const new_layer = this.#dpLayer(node.id);
        const new_layer_id = new_layer.getId();

        const position =  this.#Layers_list[node.id].getNode().getPosition();
        const newNode = this.#LayerTree.insertAt(new_layer_id,true, group_id, position+1);
        new_layer.setNode(newNode);
        duplicateLayerFunc(node.id);
      }else{
        const new_group = this.#dpGroup(node.id);
        const new_group_id = new_group.getId();
        groupStack.push({old: node.id, new: new_group_id});
        const position = this.#Groups_list[node.id].getNode().getPosition();

        const newNode = this.#LayerTree.insertAt(new_group_id,false, group_id, position+1);
        new_group.setNode(newNode);
      }
    }
  }

  removeSelected(){
    const list = this.getSelectedNodes();

    const removedList = [];

    for(let i =0; i < list.length;i++){
      const node = list[i];

      if(node.isLayer){
        if(!this.#Layers_list[node.id].isActive) continue;
        this.#Layers_list[node.id].isActive = false;
        this.#activeLayers--;
      }else{
        if(!this.#Groups_list[node.id].isActive) continue;
        this.#Groups_list[node.id].isActive = false;
      }

      const parent_pointer = node.parent;
      const removed_node = node.parent.removeChildren(node.id, node.isLayer);
      removed_node.setParent(parent_pointer);
      removedList.push(removed_node);
      
    }
    return removedList;


  }


  
  getOpacity(){
    let i = this.#ACTIVE_LAYER !== -1? this.#ACTIVE_LAYER : -1;
    if(i !== -1){
      return this.#Layers_list[i].getOpacity();
    }
    i = this.#ACTIVE_GROUP !== -1? this.#ACTIVE_GROUP: -1;
    if(i !== -1){
      return this.#Groups_list[i].getOpacity();
    }
    return NaN;

  }

  setOpacity(v){
    const list  = this.getSelectedNodes();
    for(let i =0; i < list.length;i++){
      const node = list[i];

      if(node.isLayer){
        this.#Layers_list[node.id].setOpacity(v);
      }else{
        this.#Groups_list[node.id].setOpacity(v);
      }

    }
  }

  getSelectedNodes(){
    const list = this.#LayerTree.flatten(0);
    const result = [];
    let groupStack = []; 
    for(let i = 1; i < list.length; i++){
      const node = list[i];
      while(groupStack.length !=0 && node.parent?.id != groupStack[groupStack.length-1]){
        groupStack.pop();
        
      } 
      if(groupStack.length != 0){
        result.push(node);
        if(!node.isLayer) groupStack.push(node.id);
        continue;
      }



      if(node.isLayer){ // layer
        const l = this.#Layers_list[node.id];
        if(l.getSelected())  result.push(node);
      }else{
        const g = this.#Groups_list[node.id];
        if(g.getSelected()){
          result.push(node);
          groupStack.push(node.id);
        } 
      }



    }
    return result;
  }


  deselectAllNodes(){
    const selected = this.getSelectedNodes();
    for(let i = 0; i < selected.length;i++){
      const node = selected[i];
      if(node.isLayer){
        this.#Layers_list[node.id].setSelected(false);
      }else{
        this.#Groups_list[node.id].setSelected(false);
      }
    }

  }

  cleanRenderLayers(){
    this.#Render_layers.splice(0, this.#Render_layers.length);

  }

  getActiveLayer(){
    return this.#ACTIVE_LAYER;
  }

  getTotalLayers(){
    return this.#activeLayers;
  }


  layersArea_append(child){
    // "group 0"
    this.root.appendChild(child);

  }


  clearGroups(){
    this.root.replaceChildren();
    for(let i =1; i< this.#Groups_list.length;i++){
      const group = this.#Groups_list[i];
      group.component.clearChildren();
    }
  }

  render(){
    this.clearGroups();
    const renderList = this.#LayerTree.flatten(0);
    const postRender = [];
    for(let i = 1; i < renderList.length;i++){
      const node = renderList[i];
      if(node.isLayer){
        const layer = this.#Layers_list[node.id];
        if(node.parent.id==0){
          postRender.push(layer.component.root);
        }else{
          this.#Groups_list[node.parent.id].component.appendChild(layer.component.root);
        }
      }else{
        const group = this.#Groups_list[node.id];
        if(node.parent.id==0){
          postRender.push(group.component.root);
        }else{
          this.#Groups_list[node.parent.id].component.appendChild(group.component.root);
        }
      }
    }
    for(let i = postRender.length-1; i >=0 ; i--){
      this.layersArea_append(postRender[i]);
    }


  }

  getAllNodes(){
    return this.#LayerTree.flatten(0);
  }

  setLayersImageThumb(orderList, dataList){
    
    for (let i = 0; i < orderList.length; i++) {
      if(orderList[i].isLayer === false) continue;
      const id = orderList[i].id;     
      const e = dataList[id];
      if(e.data == null) continue;
      console.log(this.#Layers_list[id])
      this.#Layers_list[id].component.setImageThumb(e.data,0,0)
    }


  }







}