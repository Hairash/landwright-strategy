import {uiIconGeometry} from './ui-icon-geometry.js';
/** Supplied UI-only manifest. Gameplay art remains in the sprite catalog. */
export const uiAssets = {
  "schemaVersion": 1,
  "chrome": {
    "network": "icons/chrome/network.png",
    "tech": "icons/chrome/tech.png",
    "knowledge": "icons/chrome/knowledge.png",
    "settings": "icons/chrome/settings.png",
    "fit": "icons/chrome/fit.png",
    "close": "icons/chrome/close.png",
    "lock": "icons/chrome/lock.png",
    "learned": "icons/chrome/learned.png",
    "disband": "icons/chrome/disband.png",
    "pause": "icons/chrome/pause.png",
    "play": "icons/chrome/play.png",
    "fast": "icons/chrome/fast.png",
    "arrow": "icons/actions/next.png",
    "income": "icons/actions/input.png",
    "expenditure": "icons/actions/output.png"
  },
  "actions": {
    "action": "icons/actions/action.png",
    "attack": "icons/actions/attack.png",
    "board": "icons/actions/board.png",
    "bombard": "icons/actions/bombard.png",
    "bridge": "icons/actions/bridge.png",
    "buildBarricade": "icons/actions/buildBarricade.png",
    "buy": "icons/actions/buy.png",
    "cancel": "icons/actions/cancel.png",
    "cancelWork": "icons/actions/cancelWork.png",
    "capacity": "icons/actions/capacity.png",
    "capture": "icons/actions/capture.png",
    "clearForest": "icons/actions/clearForest.png",
    "close": "icons/chrome/close.png",
    "collapse": "icons/actions/collapse.png",
    "confirm": "icons/actions/confirm.png",
    "construct": "icons/actions/construct.png",
    "damage": "icons/actions/damage.png",
    "defense": "icons/actions/defense.png",
    "demolish": "icons/actions/demolish.png",
    "deploy": "icons/actions/deploy.png",
    "detection": "icons/actions/detection.png",
    "disable": "icons/actions/disable.png",
    "disarmBomb": "icons/actions/disarmBomb.png",
    "disarmTrap": "icons/actions/disarmTrap.png",
    "dismantleBarricade": "icons/actions/dismantleBarricade.png",
    "east": "icons/actions/east.png",
    "end": "icons/actions/end.png",
    "expand": "icons/actions/expand.png",
    "faction": "icons/actions/faction.png",
    "fit": "icons/chrome/fit.png",
    "heal": "icons/actions/heal.png",
    "hp": "icons/actions/hp.png",
    "immobilize": "icons/actions/immobilize.png",
    "info": "icons/actions/info.png",
    "input": "icons/actions/input.png",
    "license": "icons/actions/license.png",
    "load": "icons/actions/load.png",
    "locked": "icons/actions/locked.png",
    "makeFarmland": "icons/actions/makeFarmland.png",
    "makeGrass": "icons/actions/makeGrass.png",
    "menu": "icons/actions/menu.png",
    "monument": "icons/actions/monument.png",
    "mountain": "icons/actions/mountain.png",
    "move": "icons/actions/move.png",
    "movement": "icons/actions/movement.png",
    "next": "icons/actions/next.png",
    "north": "icons/actions/north.png",
    "output": "icons/actions/output.png",
    "passengers": "icons/actions/passengers.png",
    "placeBomb": "icons/actions/placeBomb.png",
    "placeTrap": "icons/actions/placeTrap.png",
    "plantForest": "icons/actions/plantForest.png",
    "productionOff": "icons/actions/productionOff.png",
    "productionOn": "icons/actions/productionOn.png",
    "protect": "icons/actions/protect.png",
    "recruit": "icons/actions/recruit.png",
    "removeFarmland": "icons/actions/removeFarmland.png",
    "round": "icons/actions/round.png",
    "save": "icons/actions/save.png",
    "selectPassenger": "icons/actions/selectPassenger.png",
    "sell": "icons/actions/sell.png",
    "sentinelFire": "icons/actions/sentinelFire.png",
    "settings": "icons/chrome/settings.png",
    "siegeAttack": "icons/actions/siegeAttack.png",
    "skip": "icons/actions/skip.png",
    "south": "icons/actions/south.png",
    "speedFast": "icons/actions/speedFast.png",
    "speedInstant": "icons/actions/speedInstant.png",
    "speedNormal": "icons/actions/speedNormal.png",
    "starved": "icons/actions/starved.png",
    "timer": "icons/actions/timer.png",
    "undeploy": "icons/actions/undeploy.png",
    "undo": "icons/actions/undo.png",
    "unload": "icons/actions/unload.png",
    "unlocked": "icons/actions/unlocked.png",
    "visibility": "icons/actions/visibility.png",
    "wait": "icons/actions/wait.png",
    "warning": "icons/actions/warning.png",
    "west": "icons/actions/west.png",
    "disband": "icons/chrome/disband.png",
    "pause": "icons/chrome/pause.png",
    "play": "icons/chrome/play.png",
    "fast": "icons/chrome/fast.png"
  },
  "skills": {
    "basicFortification": {
      "icon": "icons/skills/basicFortification.png",
      "teachingBuilding": "builders"
    },
    "barricadeConstruction": {
      "icon": "icons/skills/barricadeConstruction.png",
      "teachingBuilding": "builders"
    },
    "barricadeDismantling": {
      "icon": "icons/skills/barricadeDismantling.png",
      "teachingBuilding": "builders"
    },
    "defensiveCombat": {
      "icon": "icons/skills/defensiveCombat.png",
      "teachingBuilding": "training"
    },
    "cultivation": {
      "icon": "icons/skills/cultivation.png",
      "teachingBuilding": "agriculture"
    },
    "landReclamation": {
      "icon": "icons/skills/landReclamation.png",
      "teachingBuilding": "agriculture"
    },
    "intensiveCultivation": {
      "icon": "icons/skills/intensiveCultivation.png",
      "teachingBuilding": "agriculture"
    },
    "reforestation": {
      "icon": "icons/skills/reforestation.png",
      "teachingBuilding": "engineering"
    },
    "bridgeEngineering": {
      "icon": "icons/skills/bridgeEngineering.png",
      "teachingBuilding": "engineering"
    },
    "masonryFortification": {
      "icon": "icons/skills/masonryFortification.png",
      "teachingBuilding": "engineering"
    },
    "fortressEngineering": {
      "icon": "icons/skills/fortressEngineering.png",
      "teachingBuilding": "engineering"
    },
    "mechanicalTraps": {
      "icon": "icons/skills/mechanicalTraps.png",
      "teachingBuilding": "engineering"
    },
    "demolitionEngineering": {
      "icon": "icons/skills/demolitionEngineering.png",
      "teachingBuilding": "engineering"
    },
    "cartography": {
      "icon": "icons/skills/cartography.png",
      "teachingBuilding": "explorers"
    },
    "mountaineering": {
      "icon": "icons/skills/mountaineering.png",
      "teachingBuilding": "explorers"
    },
    "fieldcraft": {
      "icon": "icons/skills/fieldcraft.png",
      "teachingBuilding": "explorers"
    },
    "medicalInfrastructure": {
      "icon": "icons/skills/medicalInfrastructure.png",
      "teachingBuilding": "apothecaryGuild"
    },
    "herbalMedicine": {
      "icon": "icons/skills/herbalMedicine.png",
      "teachingBuilding": "apothecaryGuild"
    },
    "advancedBotany": {
      "icon": "icons/skills/advancedBotany.png",
      "teachingBuilding": "apothecaryGuild"
    },
    "reinforcedConstruction": {
      "icon": "icons/skills/reinforcedConstruction.png",
      "teachingBuilding": "fortification"
    },
    "defensiveArtillery": {
      "icon": "icons/skills/defensiveArtillery.png",
      "teachingBuilding": "fortification"
    },
    "protectiveEquipment": {
      "icon": "icons/skills/protectiveEquipment.png",
      "teachingBuilding": "fortification"
    },
    "precisionEngineering": {
      "icon": "icons/skills/precisionEngineering.png",
      "teachingBuilding": "precision"
    },
    "controlledDemolition": {
      "icon": "icons/skills/controlledDemolition.png",
      "teachingBuilding": "refinery"
    },
    "explosiveWarfare": {
      "icon": "icons/skills/explosiveWarfare.png",
      "teachingBuilding": "refinery"
    },
    "advancedCommerce": {
      "icon": "icons/skills/advancedCommerce.png",
      "teachingBuilding": "merchants"
    },
    "commercialOrganization": {
      "icon": "icons/skills/commercialOrganization.png",
      "teachingBuilding": "merchants"
    },
    "maritimeCommerce": {
      "icon": "icons/skills/maritimeCommerce.png",
      "teachingBuilding": "merchants"
    },
    "coastalNavigation": {
      "icon": "icons/skills/coastalNavigation.png",
      "teachingBuilding": "shipyard"
    }
  },
  "licenses": {
    "planks": "icons/licenses/planks.png",
    "bricks": "icons/licenses/bricks.png",
    "metal": "icons/licenses/metal.png",
    "textile": "icons/licenses/textile.png",
    "tools": "icons/licenses/tools.png",
    "equipment": "icons/licenses/equipment.png",
    "oil": "icons/licenses/oil.png",
    "herbs": "icons/licenses/herbs.png",
    "explosives": "icons/licenses/explosives.png"
  },
  "projects": {
    "clear": "icons/actions/clearForest.png",
    "cultivation": "icons/actions/makeFarmland.png",
    "forest": "icons/actions/plantForest.png",
    "bridge": "icons/actions/bridge.png",
    "intensive": "icons/skills/intensiveCultivation.png",
    "botany": "icons/skills/advancedBotany.png",
    "drain": "icons/skills/landReclamation.png",
    "demolish": "icons/skills/demolitionEngineering.png"
  },
  "abilities": {
    "barricade": "icons/abilities/barricade.png",
    "bridge": "icons/abilities/bridge.png",
    "capture": "icons/abilities/capture.png",
    "counterattack": "icons/abilities/counterattack.png",
    "disarm": "icons/abilities/disarm.png",
    "farmland": "icons/abilities/farmland.png",
    "forest": "icons/abilities/forest.png",
    "mountainTraversal": "icons/abilities/mountainTraversal.png"
  }
} as const;
export type UINamespace = 'chrome'|'actions'|'skills'|'licenses'|'projects'|'abilities';
export function uiAsset(namespace:UINamespace,id:string,extra=''){
 const entries=uiAssets[namespace] as Record<string,string|{icon:string}>;
 const entry=entries[id];if(!entry)throw Error('Missing UI mapping '+namespace+':'+id);
 const path=typeof entry==='string'?entry:entry.icon;
 const g=uiIconGeometry[path];if(!g)throw Error('Missing UI geometry '+namespace+':'+id);
 return `<span class="game-icon ui-icon ${extra}" data-ui-icon="${id}" data-ui-namespace="${namespace}" aria-hidden="true"><img src="./assets/ui/landwright/${path}" alt="" draggable="false" style="position:absolute;max-width:none;width:${g.width/g.size*100}%;height:${g.height/g.size*100}%;left:${-g.x/g.size*100}%;top:${-g.y/g.size*100}%"></span>`;
}
