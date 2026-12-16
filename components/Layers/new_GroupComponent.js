import { UI_Component } from "../UI/UI_Component.js";

export class GroupComponent extends UI_Component{
  static qtd = 1;
  #groupRepresentative = null; #bottomLayer = null;

  #name;
  #SET_NAME
  #SET_VISIBLE
  #SET_LOCKED
  #SET_SELECTED

  #FUNCTION_DROP

  constructor(name, set_name, set_visible, set_locked, set_selected, f_bef, f_aft, f_drop){  
    super(document.createElement("div"));
    this.root.classList.add("group-layer");
    this.root.draggable = true;
    this.root.innerHTML=`
    <div class="js-upper-layer-drag"> </div>
    <div class="group-layer-props">
      <button class="show-content" style="margin: 0; align-items: center; width: 20px; display: flex; padding: 0;" >
        <svg class="toggle-icon rotate270" viewBox="0 0 24 24" style="scale: 0.8;">
          <line x1="16" y1="19" x2="8" y2="12"></line>
          <line x1="16" y1="5" x2="8" y2="12"></line>
        </svg>
      </button>
      <button class="group-eyes" style="margin: 0; width: 25px; padding-left: 0px; padding-right: 0; margin-left: 2px;">
        <svg viewBox="0 0 16 16" style="width: 90%; height: 90%; margin-top: 1px;"  >
        <use  href="./sources/svg/eye.svg" ></use> 
        <use class="hidden" href="./sources/svg/eyeClose.svg" ></use> 
      </svg></button>
      <h1 class="hidden9" >${name}</h1>
      <input class="hidden" value="${name}">
    </div>
  `;

    this.PropsGroupLayers = this.root.querySelector(".group-layer-props");
    this.GroupLayersArea = document.createElement("div");
    this.GroupLayersArea.classList.add("group-layer-content");
    this.bottomLayerDrag = document.createElement("div");
    this.bottomLayerDrag.classList.add("js-bottom-layer-drag");
    // this.GroupLayersArea.classList.add("hidden");
    this.topLayerDrag =  this.root.querySelector(".js-upper-layer-drag");
    this.root.appendChild(this.GroupLayersArea);
    this.root.appendChild(this.bottomLayerDrag);

    this.h1 = this.root.querySelector("h1");
    this.input = this.root.querySelector("input");
    this.btnVisible = this.root.querySelector(".group-eyes");
    this.btnContent = this.root.querySelector(".show-content");

    this.clickTimeout = null;
  
    
    this.#name = name;
    this.#SET_NAME = set_name;
    this.#SET_LOCKED = set_locked;
    this.#SET_VISIBLE = set_visible;
    this.#SET_SELECTED = set_selected;


    this.#FUNCTION_DROP = f_drop;
  
    this.display = false;
    this.visible = true;
    this.lock = false;

    this.on(this.btnVisible, "pointerdown",this.btnVisiblePointerDown );
    this.on(this.btnContent, "pointerdown",this.btnContentPointerDown );
    this.on(this.input, "blur",this.cancelName );
    this.on(this.input, "keydown",this.inputKeyDown );
    this.on(this.h1, "pointerdown",this.h1PointerDown );
    // this.on(this.h1, "dragover", this.#dragover );
    
    this.on(this.bottomLayerDrag, "drop", (e)=>{this.#root_dragleave(e);f_bef(); } );
    this.on(this.topLayerDrag, "drop", (e)=>{this.#root_dragleave(e);f_aft();} );
    this.on(this.root, "drop", this.#root_drop );

    this.on(this.root, "dragover", this.#root_dragover);
    this.on(this.root, "dragleave", this.#root_dragleave);
    // this.on(this.root, "drop", this.#root_dragleave);
  }


  #root_drop = (e) => {
    e.preventDefault();

    if (e.target === this.topLayerDrag ||e.target === this.bottomLayerDrag) return;

    this.#root_dragleave(e);
    this.#FUNCTION_DROP();
}

  #root_dragleave = (e)=>{
    e.preventDefault(); 
    e.stopPropagation();
    if (this.root.contains(e.relatedTarget) && !this.GroupLayersArea.contains(e.relatedTarget)) return;
    this.root.classList.remove("JSLayerDragging")

  }

  #root_dragover = (e)=>{
    e.preventDefault(); 
    e.stopPropagation();
    this.root.classList.add("JSLayerDragging")


  }




  setSelected = (v)=>{
    this.#SET_SELECTED(v);
  }

  appendChild = (item)=>{
    this.GroupLayersArea.appendChild(item);
  }

  setRepresentative = (renderableLayer)=>{
    this.#groupRepresentative = renderableLayer;
    this.lock = true;
  }
  getRepresentative(){ return this.#groupRepresentative;}

  setBottomLayer = (renderableLayer)=>{
    this.#bottomLayer = renderableLayer;
    this.lock = true;
  }
  getBottomLayer(){ return this.#bottomLayer;}


  clearChildren(){
    this.GroupLayersArea.replaceChildren()

  }

  inputKeyDown = (e)=>{
    switch(e.key){
      case "Escape":
        this.cancelName();
        break;
      case "Enter":
        this.updateName();
        break;
    }
  }

  h1PointerDown =  (e) => {
    const DOUBLE_CLICK_DELAY = 250;
    if (this.clickTimeout) {
      clearTimeout(this.clickTimeout);
      this.clickTimeout = null;
      this.h1.classList.add("hidden");
      this.input.classList.remove("hidden");
    } else {
      this.clickTimeout = setTimeout(() => {
        this.clickTimeout = null;
      }, DOUBLE_CLICK_DELAY);
    }
  }

  setVisibility = (v)=>{
    this.visible = v;
    const use = this.btnVisible.querySelectorAll('use'); 
    use[v?1:0].classList.add("hidden")
    use[v?0:1].classList.remove('hidden');
    this.#SET_VISIBLE(v);
  }

  btnVisiblePointerDown = (f)=>{
    this.setVisibility(!this.visible);
  }
  
  btnContentPointerDown = (f)=>{
    f.stopPropagation();
    this.display = !this.display;
    this.GroupLayersArea.classList.toggle("hidden");
    this.btnContent.querySelector("svg").classList.toggle("rotate270");
  }

  #setInputValue = (val)=>{
    this.input.value = val;

  }
  #setH1Value = (val)=>{
    this.h1.innerText = val;
  }

  setName = (name)=>{
    this.#name = name;
    this.#SET_NAME(name);
    this.cancelName();
  }

  updateName=()=>{
    this.setName(this.input.value);
  }
  cancelName=()=>{
    this.#setInputValue(this.#name);
    this.#setH1Value(this.#name);
    this.h1.classList.remove("hidden");
    this.input.classList.add("hidden");
  }


}
