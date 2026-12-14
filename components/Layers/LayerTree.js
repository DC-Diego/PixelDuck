import { TreeNode } from "./TreeNode.js";

export class LayerTree{


  #Root

  constructor(){
    this.#Root = new TreeNode(0, false, null);

  }


  DFS(node, isLayer, id){
    for(const e of node.getChildren()){
      if(e.isLayer === isLayer && e.id === id){
        return e;
      }else{
        if(e.isLayer === false){
          const r = this.DFS(e, isLayer, id);
          if(r != null) return r;
        }
      }

    }
    return null;
  }

  insertAt(id, isLayer, group_id, position) {
    const node = group_id === 0? this.#Root: this.DFS(this.#Root, group_id, false);

    if (!node) return false;
    const child = new TreeNode(id, isLayer, group_id);
    if(node.insertAt(position, child)) return child;
    return null;
  }
  insert(id, isLayer, group_id){
    const node = group_id === 0? this.#Root: this.DFS(this.#Root, false, group_id);
    if(node === null) return null;
    const child = new TreeNode(id, isLayer, group_id);
    node.appendChildren([child]);
    return child;
  }
  


  flatTree(result, node){
    for(const e of node.getChildren()){
      result.push(e);
      if(e.isLayer === false){
        const r = this.flatTree(result, e);
      }
    }
  }

  flatten(id){
    const node = id === 0? this.#Root:this.DFS(this.#Root, false, id);
    if(node === null) return null;
    const flat = [node];
    this.flatTree(flat, node);
    return flat;    
  }  
  
  removeNode(id, isLayer, group_id){
    const node = group_id === 0? this.#Root: this.DFS(this.#Root, false, group_id);
    if(node !== null) return node.removeChildren(id, isLayer);
  }

  moveNode(id, isLayer, origin, destiny, position) {
    if (!isLayer && id === destiny) return false;

    if (!isLayer && this.contains(id, destiny, false)) {
        return false;
    }

    const destinyNode = destiny === 0? this.#Root: this.DFS(this.#Root, false, destiny);
    if (!destinyNode) return false;
    const node = this.removeNode(id, isLayer, origin);
    if (!node) return false;
    const success = destinyNode.insertAt(position, node);
    
    if (!success) {
        const originNode = origin === 0? this.#Root: this.DFS(this.#Root, false, origin);

        originNode?.appendChildren([node]);
        return false;
    }

    return true;  
  }


  contains(id_origin, id_child, isLayer_child){
    const origin = id_origin === 0? this.#Root:this.DFS(this.#Root, false, id_origin);
    if (!origin) return false;
    const check = this.DFS(origin, isLayer_child, id_child);
    return check != null;

  }

 

}


