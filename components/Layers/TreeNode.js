export class TreeNode{

  id;
  isLayer; // layer or group
  parent; // top
  #children = [];

  //
  constructor(id, isLayer, parent){
    this.id = id ;
    this.isLayer = isLayer;
    this.parent = parent;


  }

  appendChildren(children){
    if(this.isLayer) return;
    for(const child of children){
      this.#children.push(child);
      child.setParent(this);
    }
  }

  setParent(pointerParent){
    this.parent = pointerParent;
  }

  getChildren(){
    return this.#children;
  }

  removeChildren(id, isLayer) {
    const index = this.#children.findIndex(child => child.id === id && child.isLayer === isLayer);

    if (index === -1) return null;
    const [child] = this.#children.splice(index, 1);
    child.parent = null;

    return child;
}

  insertAt(index, child) {
    if (index < 0 || index > this.#children.length) {
        return false;
    }

    child.parent = this;
    this.#children.splice(index, 0, child);
    return true;
}

}