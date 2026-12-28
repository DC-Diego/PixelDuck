
import {confirmDialog} from '../components/POPUP_confirm.js';
import {splashScreen} from  '../scripts/splashScreen.js';
import { ComboBox } from '../components/UI/ComboBox.js';
import { PresetInput } from '../components/UI/PresetInput.js';
import {Splitter} from  '../components/UI/Splitter.js';
import {Stepper} from  '../components/UI/Stepper.js';
import { ToggleReveal } from '../components/UI/ToggleReveal.js';
import {setActivePage, getActivePage, getActivePageName} from './navigate.js';
import {LayerManager} from '../components/LayerManager.js';
import {Timeline} from '../components/Timeline.js';
import {StateManager} from '../core/stateManager.js';
import {Orchestrator} from '../core/orchestrator.js';
import {Data} from '../core/Data.js';
import {Canvas} from '../components/Canvas.js';
import { ToolManager } from "../Tools/ToolManager.js";
import { AppPipeline } from "./AppPipeline.js";
import { ActionHistory } from '../core/ActionHistory.js';
import { Render } from '../core/Render.js';
import { TabView } from '../components/UI/TabView.js';
import { PropertiesManager } from '../components/Properties/PropertiesManager.js';
import { PixelDocument } from '../core/PixelDocument.js';
import { ToolsService } from '../Tools/ToolsService.js';
import { new_LayerManager } from '../components/Layers/new_LayerManager.js';
import { New_Timeline } from '../components/Timeline/newTimeline.js';

const stateManager = new StateManager();
const orchestrator = new Orchestrator(stateManager);
const data = new Data();

const WIDTH = 32;
const HEIGHT = 32;
const pixelDocument = new PixelDocument(data, WIDTH, HEIGHT);

ToolsService.pixelDocument = pixelDocument;

const canvasArea = document.getElementById("canvasArea");

const CommitStateService=()=>{
  orchestrator.commit();
}

const timeline = new Timeline(document.getElementById("timeline-viewport") , document.getElementById("frameArea"), { updateCurrentFrame: orchestrator.updateCurrentFrame, reorderFrames: data.reorder });

const newTimeline = new New_Timeline(document.getElementById("timeline-viewport") , document.getElementById("frameArea"), { updateCurrentFrame: orchestrator.updateCurrentFrame, reorderFrames: data.reorder, commit: CommitStateService })


// const layerManager = new LayerManager(document.getElementById("layer-area") ,  { updateActiveLayer: orchestrator.updateActiveLayer, updateTotalLayers: orchestrator.updateTotalLayers, updateActiveAndTotal: orchestrator.updateActiveAndTotal  });



const newLayerManager = new new_LayerManager(document.getElementById("layer-area") ,  { updateActiveLayer: orchestrator.updateActiveLayer, commit: CommitStateService  });


const App = new AppPipeline(pixelDocument);

function startApp(){
  App.setActionHistory(new ActionHistory());
  App.setRender(render);
  
  
  
}


const AppToolService=(actionList, options)=>{
  App.Tool(actionList, options); 
  // Pixel eraserTool, +1 23-3
  
}
const CommitToHistoryService=()=>{
  App.Commit(); 
  
}



const toolChangeService=(props)=>{
  propertiesManager.setNewPropertyTab(props);
  
}

const setPropertyService = (props)=>{
  toolManager.setProperties(props)
}

const updatePropertiesService = (props)=>{
  propertiesManager.updateProperties(props);
}

const grabService = (props)=>{
  transformCanvas(props);
}

const propertiesManager = new PropertiesManager(document.getElementById("property-display"), setPropertyService);

const toolManager = new ToolManager(ToolManager.Tools.GRAB, AppToolService, CommitToHistoryService, toolChangeService, updatePropertiesService, grabService);







function renderComponent(parent, child){
  parent.appendChild(child);

}

/////////////////////////////////////////
// Canvas


canvasArea.style.width = `${10*WIDTH}px`;
canvasArea.style.height = `${10*HEIGHT}px`;

const currentCanvas = new Canvas(WIDTH, HEIGHT, false, toolManager, "currentCanvas");
const beforeCanvas = new Canvas(WIDTH, HEIGHT, true, toolManager, "beforeCanvas");
const afterCanvas = new Canvas(WIDTH, HEIGHT, true, toolManager, "afterCanvas");
const onion_beforeCanvas = new Canvas(WIDTH, HEIGHT, true, toolManager, "onion_beforeCanvas");
const onion_nextCanvas = new Canvas(WIDTH, HEIGHT, true, toolManager, "onion_nextCanvas");

canvasArea.appendChild(beforeCanvas.root);
canvasArea.appendChild(currentCanvas.root);
canvasArea.appendChild(afterCanvas.root);
canvasArea.appendChild(onion_beforeCanvas.root);
canvasArea.appendChild(onion_nextCanvas.root);

const render = new Render(beforeCanvas, currentCanvas, afterCanvas, onion_beforeCanvas, onion_nextCanvas);


// Canvas
/////////////////////////////////////////


const mainViewport = document.getElementById("mainViewport");

const moveHandTool = document.getElementById("moveHandTool");
const brushTool = document.getElementById("brushTool");
const eraserTool = document.getElementById("eraserTool");
const bucketFillTool = document.getElementById("bucketFillTool");

eraserTool.addEventListener("pointerdown", ()=>{
  toolManager.setActiveTool(ToolManager.Tools.ERASER);
  mainViewport.style.cursor="default";
});

brushTool.addEventListener("pointerdown", ()=>{
  toolManager.setActiveTool(ToolManager.Tools.BRUSH);
  mainViewport.style.cursor="default";
});
moveHandTool.addEventListener("pointerdown", ()=>{
  toolManager.setActiveTool(ToolManager.Tools.GRAB);
  mainViewport.style.cursor="grab";
});
bucketFillTool.addEventListener("pointerdown", ()=>{
  toolManager.setActiveTool(ToolManager.Tools.BUCKET_FILL);
  mainViewport.style.cursor="default";  
  
});
////////////////// TEMPORARY, UNTIL TOOLS CLASS/DOCUMENT!!!


toolManager.setActiveTool(ToolManager.Tools.BRUSH);
brushTool.classList.add('activeTool');



mainViewport.addEventListener('pointerdown', (e)=>{ 
  if(toolManager.getActiveToolName() == ToolManager.Tools.GRAB) {
    toolManager.pointerDown(e.x, e.y, {mainViewport: mainViewport, canvasProperties: stateManager.getState().canvasProperties });
  }
});

const transformCanvas = (props)=>{
  canvasArea.style.transform = `translateX(${props.tx}px)
   translateY(${props.ty}px)
   scale(${props.scale})`;

}
mainViewport.addEventListener('pointermove', (e)=>{
  
  if(toolManager.getActiveToolName() == ToolManager.Tools.GRAB)
    toolManager.pointerMove(e.x, e.y, { transformCanvas: transformCanvas });
});

mainViewport.addEventListener('pointerup', (e)=>{ 
  if(toolManager.getActiveToolName() == ToolManager.Tools.GRAB){
    toolManager.pointerUp(e.x, e.y, {mainViewport: mainViewport});
  }
});


////////////////// TEMPORARY, UNTIL TOOLS CLASS/DOCUMENT!!!

document.querySelectorAll(".tool").forEach((e)=>{
  e.addEventListener('click',()=>{
    document.querySelector('.activeTool')?.classList.remove('activeTool');
    e.classList.add('activeTool');
})});


document.getElementById("toggleToolbar").addEventListener('click', ()=>{
  const toolbar = document.getElementById("toolbar");
  const toggleIcon = document.querySelector('.toggle-icon');
  toggleIcon.classList.toggle("rotate");
  toolbar.classList.toggle("hidden");
});


// propertiesManager.setNewPropertyTab(teste)

const PropertiesTabView = new TabView (document.getElementById("properties"));

const timelineSplitter = new Splitter (document.getElementById("timeline"), 'h', -1 );
const propertiesSplitter = new Splitter (document.getElementById("propertiesPanel"), 'v', -1);
const layersSplitter = new Splitter (document.getElementById("layers"), 'h', 1);



const currentFrame = new Stepper(document.getElementById("currentFrame"),1 ,1, true, (e)=>{
  orchestrator.updateCurrentFrame(e);
  CommitStateService();
  } );

const startingFrame = new Stepper(document.getElementById("starterFrame"), 1,1, false, (e)=>{
  orchestrator.updateStartFrame(e);
  CommitStateService();
});
const layerOpacity = new Stepper(document.getElementById("opacity"), 1,0.5, true, (e)=>{ 
  newLayerManager.setOpacity(e)
  TEMPORARY_SETCANVASOPACITY(e);

});

const endingFrame= new Stepper(document.getElementById("endingFrame"), 1,1, false, (e)=>{
  orchestrator.updateEndFrame(e);
  CommitStateService();
});
const onionSkin = new ToggleReveal(document.getElementById("onionSkin"));

const onionSkinOptions = document.getElementById('onionSkinAdvancedOptions');
onionSkinOptions.addEventListener('pointerdown', ()=>{ 
  renderComponent(document.body, confirmDialog('Onion Skin', 'Advanced options'));  
})

const playSpeed= new Stepper(document.getElementById("playSpeed"), 0.01, 0.85, false, (e)=>{
  orchestrator.updateSpeed(e);
  CommitStateService();

});
const loopCombo = new ComboBox(document.getElementById("loopingMode"), ["Play once", "Playback", "Ping-Pong"], (e)=>{
  orchestrator.updateLoopingType(e);
  CommitStateService();
});
const FPSinput = new PresetInput(document.getElementById("FPSset"), ["24", "48", "60", "120"], (e)=>{
  orchestrator.updateFPS(e);
  CommitStateService();
});

playSpeed.setValue(1);

const btnNewLayer = document.getElementById("btn-new-layer");
const btnRemoveLayer = document.getElementById("btn-remove-layer");
const btnDuplicateLayer = document.getElementById("btn-duplicate-layer");
const btnGroupLayers = document.getElementById("btn-group-layers");


const createLayer = (position, totalLayers)=>{ 
  if(totalLayers == 0) position = 0
  const layer = newLayerManager.createLayer();
  data.newLayer();
  orchestrator.updateActiveAndTotal(layer.getId(), newLayerManager.getTotalLayers());
  CommitStateService();
  newLayerManager.render()
  
}
const duplicateLayer = (position, totalLayers)=>{
  const qtd = newLayerManager.duplicateSelected(data.duplicateLayer);
  orchestrator.updateActiveAndTotal(newLayerManager.getActiveLayer(), newLayerManager.getTotalLayers());
  CommitStateService();
  newLayerManager.render();
}

const removeLayer = (totalLayers)=>{
  newLayerManager.removeSelected()
  orchestrator.updateActiveAndTotal(-1, newLayerManager.getTotalLayers());
  CommitStateService();
  newLayerManager.render()
  // orchestrator.updateTotalLayers(totalLayers-1);

}

btnGroupLayers.addEventListener("pointerdown", ()=>{
  const group = newLayerManager.groupSelected();
  // orchestrator.updateActiveLayer(group.getRepresentative().renderableOrder);
  newLayerManager.render();

});

btnDuplicateLayer.addEventListener("pointerdown", ()=>{
  const {activeLayer, totalLayers} = stateManager.getState();
  duplicateLayer(activeLayer, totalLayers);
  
});

btnNewLayer.addEventListener("pointerdown", ()=>{
  const {activeLayer, totalLayers} = stateManager.getState();
  createLayer(activeLayer+1, totalLayers);
  
});

btnRemoveLayer.addEventListener("pointerdown", ()=>{
  const {totalLayers} = stateManager.getState();
  if(totalLayers > 0) removeLayer(totalLayers);
  
});

const btnFrameAfter = document.getElementById("btn-insert-frame-after");
const btnFrameBefore = document.getElementById("btn-insert-frame-before");
const btnDuplicateFrame = document.getElementById("btn-duplicate-frame");
const btnRemoveFrame = document.getElementById("btn-remove-frame");


const createFrame = (position, total, totalLayers)=>{
  const id = data.newFrame(position, totalLayers);
  newTimeline.createFrames(position, id);
  // timeline.createFrames(position, id)
  orchestrator.updateCurrentFrameAndTotalFrame(position, total+1);
  newTimeline.renderFrames()

}

const duplicateFrame = (position, total, totalLayers)=>{
  // const id = data.duplicateFrame(position, totalLayers);
  const result = newTimeline.duplicateFrame((e,id)=>data.duplicateFrame(e,id,totalLayers));
  newTimeline.renderFrames();
  orchestrator.updateTotalFrames(total+result.length);
  // timeline.createFrames(position, id)
}

const removeFrame = (position, total)=>{
  // data.removeFrame(position);
  // data.reorder(position, total-1)
  // timeline.removeFrame();
  const result = newTimeline.removeFrame()
  newTimeline.renderFrames();
  orchestrator.updateTotalFrames(total-result.length);
}

createFrame(0,0,0);
createLayer(0,0);


btnRemoveFrame.addEventListener("pointerdown", ()=>{
  const {currentFrame, totalFrames} = stateManager.getState();
  removeFrame(currentFrame, totalFrames);
  CommitStateService();
});

btnDuplicateFrame.addEventListener("pointerdown", ()=>{
  const {currentFrame, totalFrames, totalLayers} = stateManager.getState();
  duplicateFrame(currentFrame+1, totalFrames, totalLayers)  
  orchestrator.updateEndFrame(endingFrame.getValue()+1);
  CommitStateService();
});

btnFrameBefore.addEventListener("pointerdown", ()=>{
  const { currentFrame, totalFrames, totalLayers} = stateManager.getState();
  createFrame(currentFrame, totalFrames, totalLayers);
  orchestrator.updateEndFrame(endingFrame.getValue()+1);
  CommitStateService();
});

btnFrameAfter.addEventListener("pointerdown", ()=>{
  const {currentFrame, totalFrames, totalLayers} = stateManager.getState();
  createFrame(currentFrame+1, totalFrames, totalLayers);
  orchestrator.updateEndFrame(endingFrame.getValue()+1);
  CommitStateService();
});



stateManager.subscribe((s)=>{
  //TotalFrames
  // timeline.setFrameContainerWidth(s.totalFrames);
  
  //updateMaxFrameControllers
  currentFrame.setMaxInput(s.totalFrames-1);
  startingFrame.setMaxInput(s.totalFrames-1);
  endingFrame.setMaxInput(s.totalFrames-1);

  //updateFrameControllers
  currentFrame.setValue(s.currentFrame);
  startingFrame.setValue(s.startFrame);
  endingFrame.setValue(s.endFrame);

  // timeline.setStartFrame(s.startFrame);
  // timeline.setEndFrame(s.endFrame);
  newTimeline.setStartFrame(s.startFrame);
  newTimeline.setEndFrame(s.endFrame);

  //loopingType
  // timeline.setLoopingType(s.loopingType);
  newTimeline.setLoopingType(s.loopingType);

  playSpeed.setValue(s.speed)
  
  // layer update 
  console.log(data)
  const activeFrameID = newTimeline.setCurrentFrame(s.currentFrame);
  newLayerManager.setActiveLayer(s.activeLayer);
  
  //pixelDocument.setActiveLayer(s.activeLayer);
  layerOpacity.setValue(newLayerManager.getOpacity());
  
  // Render + infos
  // timeline.setFrameById(s.currentFrame);


//  pixelDocument.setActiveFrame(s.currentFrame);
  pixelDocument.setFrameAndLayer(activeFrameID, s.activeLayer);
  
  const layerNodes = newLayerManager.getAllNodes();

  // const frameData = data.getFrameData(s.currentFrame);
  const frameData = data.getFrameData(activeFrameID);
  
  render.renderLayers(layerNodes, frameData , s.activeLayer);
  newLayerManager.setLayersImageThumb(layerNodes, frameData);

  // PROBLEM: maybe its useless, data only to render on canvas
  // layerManager.setLayersData(data.getFrameData(s.currentFrame));
  
  // canvasArea.innerText = layerManager.getData().data;
  // currentCanvas.innerText = layerManager.getData();
  TEMPORARY_SETCANVASOPACITY(newLayerManager.getOpacity());
  
  
  document.getElementById("info-qtdFrames-js").innerText=`Quantidade de frames: ${s.totalFrames}`;
  document.getElementById("info-duracao-js").innerText=`Duração: ${Math.floor(s.totalFrames/s.fps*100)/100}s`;


});  



function TEMPORARY_SETCANVASOPACITY(op){
  canvasArea.style.opacity = op+"%";

}  


stateManager.notify();

/// TEMPORARY ANIMATION CALLER
let intervalId = null;
window.addEventListener('keydown', (e)=>{
  const fps = FPSinput.getActiveValue();
  switch(e.key){
    case ' ': //iniciar
      // console.log(fps);  
      if(intervalId == null){

        intervalId = setInterval(() => {
          // timeline.animation();
          newTimeline.animation();
        }, 1000/(fps*playSpeed.getValue()));
      }else{
        clearInterval(intervalId);
        intervalId = null;
      }
      break;
  }
  // console.log(e.key)

})

/// TEMPORARY ANIMATION CALLER

startApp();


// setActivePage('NewFilePage');
setActivePage('WorkSpacePage');

splashScreen();
/*
renderComponent(document.body, confirmDialog('Titulo lindo', 'Descrição Descrição Descrição Descrição', confirmar, cancelar));
*/
// renderComponent(document.body, newFile());
