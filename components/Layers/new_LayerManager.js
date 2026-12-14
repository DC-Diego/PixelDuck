import { UI_Component } from "../UI/UI_Component.js";
import { new_LayerLogic } from "./new_LayerLogic.js"


export class new_LayerManager extends UI_Component{


  #layerIncrementer = 0;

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



  createLayer(){
    const layer = new new_LayerLogic(this.#layerIncrementer++, null, 0,{layerPointerDown: this.layerPointerDown ,DRAG_BEFORE: ()=>{}, DRAG_AFTER: ()=>{}});
    const position = this.#ACTIVE_LAYER == -1?0:this.#ACTIVE_LAYER+1;
    this.#Layers_list.splice(position,0, layer);
    this.#ACTIVE_LAYER = position;
    this.#ORCHESTRATOR_EVENTS.updateActiveLayer(position);
   
    this.buildRender();
    this.render();
  }


  duplicateLayer(){






  }


  getSelectedGroupsAndLayers(){
    const selectedList = [];
    let lsg = 0; // last selected group
    for(let i = this.#Layers_list.length-1; i >= 0; i++){
      const e = this.#Layers_list[i];
      const group_id = e.getGroup();
      if(e.isSelected){
        selectedList.push({isLayer: true, id: i});
      }else if(this.#Groups_list[group_id].isSelected){
        if(lsg != group_id && group_id != 0){
          selectedList.push({isLayer: false, id: group_id});
          lsg = group_id;
        }
        selectedList.push({isLayer: true, id: i});
      }


    }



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