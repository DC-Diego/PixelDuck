import { UI_Component } from "../UI/UI_Component.js";

export class LayerComponent extends UI_Component{
  #SET_NAME;
  #SET_VISIBLE;
  #SET_SELECTED;
  #name = 'null';

  constructor(set_name, set_visible, set_selected, name,f_bef, f_aft){
    super(document.createElement("div"));

    this.#SET_NAME = set_name;
    this.#SET_VISIBLE = set_visible;
    this.#SET_SELECTED = set_selected;
    this.#name = name;

    this.root.classList.add("layer");
    this.root.draggable = true;
    this.root.innerHTML = `
    <div class="js-upper-layer-drag" draggable=true> </div>
    <div class="sub-layer">
    <button class="layer-eye" style="margin: 0; min-width: 40px;  width: 40px;" >
      <svg viewBox="0 0 16 16" style="width: 90%; height: 90%;"  >
        <use href="./sources/svg/eye.svg" ></use> 
        <use class="hidden" href="./sources/svg/eyeClose.svg" ></use> 
      </svg></button>
    <div class="layer-image"><img src="" alt=""></div>  
    <h1 class="hidden1" > ${name}</h1>
    <input class="hidden" value="${name}" >
    </div>
    <div class="js-bottom-layer-drag"> </div>
  `;
    this.h1 = this.root.querySelector("h1");
    this.input = this.root.querySelector("input");
    this.button = this.root.querySelector("button");
    this.visible = true;
    this.clickTimeout = null;
    this.imageThumb = this.root.querySelector("img");
    
    this.topLayerDrag =  this.root.querySelector(".js-upper-layer-drag");
    this.bottomLayerDrag = this.root.querySelector(".js-bottom-layer-drag");

    this.on(this.button, "pointerdown", this.#buttonPointerDown );
    this.on(this.input, "blur", this.cancelName );
    this.on(this.input, "keydown", this.inputKeyDown );
    this.on(this.h1, "pointerdown", this.h1PointerDown );
    this.on(this.bottomLayerDrag, "drop", ()=> f_bef() );
    this.on(this.topLayerDrag, "drop", ()=> f_aft() );
  
    this.on(this.root, "dragover", this.#root_dragover);
    this.on(this.root, "dragleave", this.#root_dragleave);
    this.on(this.root, "drop", this.#root_dragleave);
  
  }

  #root_dragleave = (e)=>{
    e.preventDefault(); 
    e.stopPropagation();
    if (this.root.contains(e.relatedTarget)) return;
    this.root.classList.remove("JSLayerDragging")

  }

  #root_dragover = (e)=>{
    e.preventDefault(); 
    e.stopPropagation();
    this.root.classList.add("JSLayerDragging")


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

  #buttonPointerDown = (f)=>{
    f.stopPropagation();
    this.toggleVisible();
  }

  setImageThumb(thumb){
    URL.revokeObjectURL(this.imageThumb.src);
    const canvas = document.createElement("canvas");
    canvas.width = thumb.width;
    canvas.height = thumb.height;

    const ctx = canvas.getContext("2d");
    ctx.putImageData(thumb, 0, 0);

    canvas.toBlob((blob) => {
        this.imageThumb.src = URL.createObjectURL(blob);
    }, "image/png");
  }

  setSelected = (v)=>{
    this.#SET_SELECTED(v);

  }

  setVisible = (v)=>{
    this.visible = v;
    this.#SET_VISIBLE(v);
    const use = this.button.querySelectorAll('use'); 
    use[v?1:0].classList.add("hidden")
    use[v?0:1].classList.remove('hidden');

  }

  toggleVisible(){
    this.setVisible(!this.visible);
  }

  #updateInput = ()=>{
    this.input.value = this.#name;

  }
  #updateH1 = ()=>{
    this.h1.innerText = this.#name;
  }

  updateName=()=>{
    this.#name = this.input.value;
    this.#SET_NAME(this.#name);
    this.cancelName();
  }
  cancelName=()=>{
    this.#updateInput();
    this.#updateH1();
    this.h1.classList.remove("hidden");
    this.input.classList.add("hidden");
  }
}

