import { UI_Component } from "../UI/UI_Component.js";
import { LayerTree } from "./LayerTree.js";
import { LayerLogic } from "./new_LayerLogic.js"
import { TreeNode } from "./TreeNode.js";

export class new_LayerManager extends UI_Component{


  #layerIncrementer = 0;
  
  #LayerTree = null;

  #Layers_list = [];
  #Groups_list = [];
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
      layer.isSelected = !layer.isSelected;
      this.#LAST_SELECTED = position;

    }else{
      this.#ACTIVE_LAYER = position;
      this.#ORCHESTRATOR_EVENTS.updateActiveLayer(position);
    }
  }



  #crLayer(){
    const layer = new LayerLogic(this.#layerIncrementer++, null, 0,{layerPointerDown: this.layerPointerDown ,DRAG_BELOW: ()=>{}, DRAG_UPPER: ()=>{}});
    const position = this.#ACTIVE_LAYER == -1?0:this.#ACTIVE_LAYER+1;
    this.#Layers_list.splice(position,0, layer);
    this.#ACTIVE_LAYER = position;

    const node = this.#LayerTree.insertAt(layer.getId(),true, layer.getGroup(), position);
    layer.setNode(node);
    return layer;
  }

  createLayer(){
    const layer = this.#crLayer();
    
    this.#ORCHESTRATOR_EVENTS.updateActiveLayer(this.#ACTIVE_LAYER);
    this.buildRender();
    this.render();
    return layer;
  }


  duplicateLayer(){
    const list = this.getSelectedNodes();
    for(let i =0; i < list.length;i++){
      const node = list[i];
      if(node.isLayer){
        const group_id = node.parent.id; // colocar group_id correto
        const layer = this.#crLayer();
        layer.setGroup(group_id);
        this.#LayerTree.insert(layer.getId(), true, group_id);
      }else{
        const group_id = node.parent.id; // colocar group_id correto
        // função que cria grupo
        // função que seta o grupo do grupo
        this.#LayerTree.insert(-1,false, group_id);
        // -1 é id imaginário do grupo, até que ele tenha uma classe...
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
        if(l.isSelected)  result.push(node);
      }else{
        const g = this.#Groups_list[node.id];
        if(g.isSelected) result.push(node);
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