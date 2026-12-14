import { UI_Component } from "../UI/UI_Component.js";
import { LayerTree } from "./LayerTree.js";
import { LayerLogic } from "./new_LayerLogic.js"
import { TreeNode } from "./TreeNode.js";
import { GroupLogic } from "./new_GroupLogic.js";

export class new_LayerManager extends UI_Component{


  #layerIncrementer = 0;
  
  #LayerTree = null;

  #Layers_list = [];
  #Groups_list = [null];
  #Render_layers = [];


  #SHIFT_PRESSED = false;
  #CTRL_PRESSED = false;

  #ORCHESTRATOR_EVENTS;

  #ACTIVE_LAYER = -1;
  #LAST_SELECTED = -1;

  constructor(layersArea, ORCHESTRATOR_EVENTS){
    super(layersArea);
    this.#ORCHESTRATOR_EVENTS = ORCHESTRATOR_EVENTS;
    this.#LayerTree = new LayerTree();

  }


  layerPointerDown(position){
    e.stopPropagation()
    const layer = this.#Layers_list[position];
    if(this.#SHIFT_PRESSED){
      // SELECIONAR DO ULTIMO SELECIONADO, ATÉ ESSA

    }else if(this.#CTRL_PRESSED){
      layer.setSelected(!layer.getSelected());
      this.#LAST_SELECTED = position;

    }else{
      this.#ACTIVE_LAYER = position;
      this.#ORCHESTRATOR_EVENTS.updateActiveLayer(position);
    }
  }

  #crGroup(){
    const newGroup = new GroupLogic(this.#Groups_list.length, null, 0, null);
    this.#Groups_list.push(newGroup);

    return newGroup;


  }

  #crLayer(){
    const layer = new LayerLogic(this.#layerIncrementer++, null, 0,{layerPointerDown: this.layerPointerDown ,DRAG_BELOW: ()=>{}, DRAG_UPPER: ()=>{}});
    
    
    const i = this.#ACTIVE_LAYER == -1?0:this.#ACTIVE_LAYER;
    const position = this.#Layers_list[i].getNode().getPosition();
    this.#Layers_list.push(layer);

    const node = this.#LayerTree.insertAt(layer.getId(),true, layer.getGroup(), position+1);
    layer.setNode(node);
    return layer;
  }

  createLayer(){
    const layer = this.#crLayer();
    this.#ACTIVE_LAYER = layer.getId();
    this.#ORCHESTRATOR_EVENTS.updateActiveLayer(this.#ACTIVE_LAYER);
    this.buildRender();
    this.render();
    return layer;
  }

  groupSelected(){
    const list = this.getSelectedNodes();

    const group = this.#crGroup();
    const nodeGroup = new TreeNode(group.getId(),false, 0);
    group.setNode(nodeGroup);

    for(let i =0; i < list.length;i++){
      const node = list[i];
      nodeGroup.appendChildren(node);


    }


  }



  #dpGroup(id){
    const original = this.#Groups_list[id];
    const newGroup = new GroupLogic(this.#Groups_list.length, `${original.getName()} (copy)`, original.getGroup(), null);
    
   
    this.#Groups_list.push(newGroup);

    return newGroup;
    
  }
  #dpLayer(id){
    const original = this.#Layers_list[id];
    const newLayer = new LayerLogic(this.#Layers_list.length, `${original.getName()} (copy)`  , original.getGroup(), {layerPointerDown: this.layerPointerDown ,DRAG_BELOW: ()=>{}, DRAG_UPPER: ()=>{}});

    this.#Layers_list.push(newLayer);

    return newLayer;

  }

  duplicateSelected(){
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

        const node = this.#LayerTree.insertAt(new_layer_id,true, group_id, position+1);
        new_layer.setNode(node);

      }else{
        const new_group = this.#dpGroup(node.id);
        const new_group_id = new_group.getId();
        groupStack.push({old: node.id, new: new_group_id});

        const position = this.#Groups_list[node.id].getNode().getPosition();

        const node = this.#LayerTree.insertAt(new_group_id,false, group_id, position+1);
        new_group.setNode(node);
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
        if(g.getSelected()) result.push(node);
        groupStack.push(node.id);
      }



    }
    return result;
  }


  cleanRenderLayers(){
    this.#Render_layers.splice(0, this.#Render_layers.length);

  }

  buildRender(){
    this.cleanRenderLayers();
    this.#Layers_list.forEach((layer,i)=>{
      if(layer.isActive){
        this.#Render_layers.push(layer);
        layer.renderPosition = i;
      }
    });
  }

  layersArea_append(child){
    this.root.appendChild(child);

  }

  render_Groups_Function(group_id){
    const g = this.#Groups_list[group_id-1]; //id -1 because, for example, group_id = 1 on position 0 in the Groups_list list
    if(g.group_id == 0){
      this.layersArea_append(g);
    }else{
      const group = this.render_Groups_Function(g.group_id);
      group.appendChild(g);
      
    }
    return g;
  }

  render(){
    this.root.innerHTML = "";
    for(let i = this.#Render_layers.length-1; i >=0;i--){
      const layer = this.#Render_layers[i];
      if(layer.group_id == 0){
        layersArea_append(layer.component);
      }else{
        const group = this.render_Groups_Function(layer.group_id);
        group.appendChild(layer);
      }
    }

  }











}