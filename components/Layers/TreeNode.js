export class TreeNode{

  id;
  isLayer; // layer or group
  parent; // top
  #position;
  #children = [];

  //
  constructor(id, isLayer, parent){
    this.id = id ;
    this.isLayer = isLayer;
    this.parent = parent;


  }

  appendChildren(children){
    if(this.isLayer) return;
    console.log(children)
    for(const child of children){
      this.#children.push(child);
      child.setParent(this);
    }
    this.updateChildrenPosition();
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

    this.updateChildrenPosition();
    
    return child;
  }

  setPosition(i){
    this.#position = i;
  }
  getPosition(){
    return this.#position;
  }

  updateChildrenPosition(){
    for(let i = 0; i < this.#children.length;i ++){
      this.#children[i].setPosition(i);
    }

  }

  insertAt(position, child) {
    if (position < 0 || position > this.#children.length) {
        return false;
    }

    child.parent = this;
    this.#children.splice(position, 0, child);
    this.updateChildrenPosition()
    return true;
  }

}