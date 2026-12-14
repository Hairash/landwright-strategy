// Historical prices and auto-grants, used only during save migration.
export const V3 = {
  "B": {
    "hq": {
      "name": "Headquarters",
      "hp": 16,
      "cost": {},
      "recruits": [
        "worker",
        "scout"
      ],
      "group": "basic"
    },
    "lumber": {
      "name": "Lumber mill",
      "hp": 4,
      "cost": {
        "wood": 6
      },
      "terrain": "forest",
      "resource": "wood",
      "rate": 2,
      "group": "basic"
    },
    "farm": {
      "name": "Farm",
      "hp": 4,
      "cost": {
        "wood": 6
      },
      "terrain": "farmland",
      "resource": "food",
      "rate": 1,
      "group": "basic"
    },
    "mine": {
      "name": "Mine",
      "hp": 4,
      "cost": {
        "wood": 8
      },
      "terrain": "mountain",
      "resource": "ore",
      "rate": 2,
      "group": "basic"
    },
    "fishery": {
      "name": "Fishery",
      "hp": 4,
      "cost": {
        "wood": 6
      },
      "terrain": "water",
      "resource": "food",
      "rate": 1,
      "coastal": true,
      "group": "basic"
    },
    "weaver": {
      "name": "Weaver",
      "hp": 4,
      "cost": {
        "wood": 8,
        "ore": 2
      },
      "terrain": "farmland",
      "resource": "textile",
      "rate": 1,
      "group": "industry"
    },
    "sawmill": {
      "name": "Sawmill",
      "hp": 5,
      "cost": {
        "wood": 8,
        "ore": 2
      },
      "recipe": {
        "input": {
          "wood": 3
        },
        "output": {
          "planks": 2
        },
        "stage": 0
      },
      "group": "industry"
    },
    "watermill": {
      "name": "Watermill",
      "hp": 5,
      "cost": {
        "wood": 10,
        "ore": 3
      },
      "recipe": {
        "input": {
          "wood": 2
        },
        "output": {
          "planks": 2
        },
        "stage": 0
      },
      "coastal": true,
      "group": "industry"
    },
    "masonry": {
      "name": "Masonry",
      "hp": 5,
      "cost": {
        "wood": 8
      },
      "recipe": {
        "input": {
          "ore": 3
        },
        "output": {
          "bricks": 2
        },
        "stage": 0
      },
      "group": "industry"
    },
    "smelter": {
      "name": "Smelter",
      "hp": 5,
      "cost": {
        "wood": 10
      },
      "recipe": {
        "input": {
          "ore": 2
        },
        "output": {
          "metal": 1
        },
        "stage": 0
      },
      "group": "industry"
    },
    "toolmaker": {
      "name": "Toolmaker",
      "hp": 5,
      "cost": {
        "wood": 8,
        "planks": 4
      },
      "recipe": {
        "input": {
          "metal": 1,
          "wood": 2
        },
        "output": {
          "tools": 1
        },
        "stage": 1
      },
      "group": "industry"
    },
    "armory": {
      "name": "Armory",
      "hp": 5,
      "cost": {
        "wood": 8,
        "bricks": 4
      },
      "recipe": {
        "input": {
          "metal": 1,
          "textile": 1
        },
        "output": {
          "equipment": 1
        },
        "stage": 1
      },
      "group": "industry"
    },
    "agriculture": {
      "name": "Agricultural Center",
      "hp": 5,
      "cost": {
        "wood": 8,
        "ore": 2
      },
      "grants": "agriculture",
      "group": "infrastructure"
    },
    "engineering": {
      "name": "Engineering Guild",
      "hp": 6,
      "cost": {
        "planks": 6,
        "bricks": 6,
        "tools": 3
      },
      "grants": "engineering",
      "group": "infrastructure"
    },
    "training": {
      "name": "Training Grounds",
      "hp": 6,
      "cost": {
        "wood": 10,
        "food": 6,
        "metal": 2
      },
      "grants": "training",
      "group": "infrastructure"
    },
    "explorers": {
      "name": "Explorers’ Guild",
      "hp": 5,
      "cost": {
        "wood": 8,
        "textile": 4,
        "tools": 2
      },
      "grants": "explorers",
      "group": "infrastructure"
    },
    "merchants": {
      "name": "Merchants’ Guild",
      "hp": 5,
      "cost": {
        "planks": 6,
        "bricks": 4,
        "gold": 6
      },
      "grants": "merchants",
      "group": "infrastructure"
    },
    "market": {
      "name": "Market",
      "hp": 5,
      "cost": {
        "wood": 10,
        "ore": 2
      },
      "group": "commerce"
    },
    "barracks": {
      "name": "Barracks",
      "hp": 6,
      "cost": {
        "wood": 10
      },
      "recruits": [
        "fighter",
        "guardian"
      ],
      "grants": "walls",
      "group": "military"
    },
    "workshop": {
      "name": "Workshop",
      "hp": 6,
      "cost": {
        "wood": 12,
        "ore": 5
      },
      "recruits": [
        "siege",
        "transport",
        "trapper",
        "bombardier"
      ],
      "group": "military"
    },
    "watchtower": {
      "name": "Watchtower",
      "hp": 5,
      "cost": {
        "wood": 6,
        "ore": 2
      },
      "group": "military"
    },
    "wall": {
      "name": "Basic wall",
      "hp": 6,
      "cost": {
        "wood": 3,
        "ore": 1
      },
      "requires": "walls",
      "group": "military"
    },
    "stonewall": {
      "name": "Stone wall",
      "hp": 12,
      "cost": {
        "bricks": 2,
        "ore": 1
      },
      "requires": "engineering",
      "group": "military"
    },
    "fort": {
      "name": "Fort",
      "hp": 16,
      "cost": {
        "bricks": 6,
        "metal": 2,
        "equipment": 2
      },
      "requires": "engineering",
      "recruits": [
        "fighter",
        "guardian"
      ],
      "group": "military"
    },
    "shipyard": {
      "name": "Shipyard",
      "hp": 6,
      "cost": {
        "planks": 8,
        "metal": 3,
        "textile": 3
      },
      "coastal": true,
      "recruits": [
        "transportShip",
        "warship"
      ],
      "grants": "naval",
      "group": "maritime"
    },
    "lighthouse": {
      "name": "Lighthouse",
      "hp": 5,
      "cost": {
        "planks": 4,
        "bricks": 3
      },
      "coastal": true,
      "requires": "naval",
      "group": "maritime"
    },
    "monument": {
      "name": "Great Monument",
      "hp": 16,
      "cost": {
        "planks": 25,
        "bricks": 30,
        "metal": 20,
        "textile": 15,
        "tools": 15,
        "equipment": 10,
        "instruments": 8,
        "munitions": 8,
        "luxuries": 10,
        "alloy": 8,
        "medicine": 8,
        "jewelry": 8,
        "gold": 50
      },
      "group": "commerce"
    },
    "crystalMine": {
      "name": "Crystal Mine",
      "hp": 4,
      "cost": {
        "wood": 8,
        "ore": 3
      },
      "deposit": "crystals",
      "resource": "crystals",
      "rate": 1,
      "group": "industry"
    },
    "oilWell": {
      "name": "Oil Well",
      "hp": 4,
      "cost": {
        "wood": 8,
        "ore": 2
      },
      "deposit": "oil",
      "resource": "oil",
      "rate": 1,
      "group": "industry"
    },
    "spiceGarden": {
      "name": "Spice Garden",
      "hp": 4,
      "cost": {
        "wood": 6,
        "food": 2
      },
      "deposit": "spices",
      "resource": "spices",
      "rate": 1,
      "group": "industry"
    },
    "tungstenMine": {
      "name": "Tungsten Mine",
      "hp": 4,
      "cost": {
        "wood": 8,
        "ore": 4
      },
      "deposit": "tungsten",
      "resource": "tungsten",
      "rate": 1,
      "group": "industry"
    },
    "herbGarden": {
      "name": "Herb Garden",
      "hp": 4,
      "cost": {
        "wood": 6,
        "food": 2
      },
      "deposit": "herbs",
      "resource": "herbs",
      "rate": 1,
      "group": "industry"
    },
    "pearlCollector": {
      "name": "Pearl Collector",
      "hp": 4,
      "cost": {
        "wood": 8,
        "ore": 2
      },
      "deposit": "pearls",
      "resource": "pearls",
      "rate": 1,
      "coastal": true,
      "group": "maritime"
    },
    "precision": {
      "name": "Precision Workshop",
      "hp": 6,
      "cost": {
        "wood": 8,
        "tools": 3,
        "crystals": 2
      },
      "recipe": {
        "input": {
          "crystals": 1,
          "metal": 1
        },
        "output": {
          "instruments": 1
        },
        "stage": 2
      },
      "grants": "precision",
      "recruits": [
        "sentinel"
      ],
      "group": "industry"
    },
    "refinery": {
      "name": "Oil Refinery",
      "hp": 5,
      "cost": {
        "wood": 8,
        "metal": 3,
        "oil": 2
      },
      "recipe": {
        "input": {
          "oil": 1,
          "ore": 2
        },
        "output": {
          "munitions": 1
        },
        "stage": 2
      },
      "grants": "demolition",
      "group": "industry"
    },
    "luxury": {
      "name": "Luxury Workshop",
      "hp": 5,
      "cost": {
        "wood": 8,
        "planks": 3,
        "spices": 2
      },
      "recipe": {
        "input": {
          "spices": 1,
          "textile": 1
        },
        "output": {
          "luxuries": 1
        },
        "stage": 2
      },
      "grants": "luxury",
      "group": "industry"
    },
    "alloyForge": {
      "name": "Alloy Forge",
      "hp": 6,
      "cost": {
        "wood": 8,
        "metal": 3,
        "tungsten": 2
      },
      "recipe": {
        "input": {
          "tungsten": 1,
          "metal": 1
        },
        "output": {
          "alloy": 1
        },
        "stage": 2
      },
      "grants": "alloy",
      "group": "industry"
    },
    "apothecaryGuild": {
      "name": "Apothecary Guild",
      "hp": 5,
      "cost": {
        "wood": 8,
        "textile": 3,
        "herbs": 2
      },
      "recipe": {
        "input": {
          "herbs": 1,
          "food": 2
        },
        "output": {
          "medicine": 1
        },
        "stage": 2
      },
      "grants": "medicine",
      "recruits": [
        "apothecary"
      ],
      "group": "industry"
    },
    "jeweler": {
      "name": "Jeweler",
      "hp": 5,
      "cost": {
        "wood": 6,
        "tools": 2,
        "pearls": 2
      },
      "recipe": {
        "input": {
          "pearls": 1,
          "gold": 1
        },
        "output": {
          "jewelry": 1
        },
        "stage": 2
      },
      "grants": "jewelry",
      "group": "industry"
    },
    "fortification": {
      "name": "Fortification Guild",
      "hp": 6,
      "cost": {
        "wood": 8,
        "bricks": 4,
        "alloy": 2
      },
      "requires": "alloy",
      "grants": "fortification",
      "group": "infrastructure"
    },
    "exchange": {
      "name": "Commercial Exchange",
      "hp": 6,
      "cost": {
        "planks": 8,
        "luxuries": 4,
        "gold": 6
      },
      "requires": "luxury",
      "goldIncome": 1,
      "group": "commerce"
    },
    "harbor": {
      "name": "Commercial Harbor",
      "hp": 6,
      "cost": {
        "planks": 8,
        "jewelry": 3,
        "pearls": 3
      },
      "requires": "jewelry",
      "coastal": true,
      "goldIncome": 2,
      "group": "commerce"
    },
    "reinforcedWall": {
      "name": "Reinforced Wall",
      "hp": 18,
      "cost": {
        "bricks": 3,
        "alloy": 2
      },
      "requires": "alloy",
      "group": "military"
    },
    "ballista": {
      "name": "Ballista Tower",
      "hp": 8,
      "cost": {
        "wood": 6,
        "metal": 3,
        "tungsten": 3
      },
      "requires": "fortification",
      "group": "military"
    },
    "hospital": {
      "name": "Field Hospital",
      "hp": 6,
      "cost": {
        "wood": 6,
        "textile": 3,
        "medicine": 3
      },
      "requires": "medicine",
      "group": "infrastructure"
    }
  },
  "U": {
    "worker": {
      "name": "Worker",
      "hp": 2,
      "move": 2,
      "cost": {
        "food": 4
      }
    },
    "fighter": {
      "name": "Fighter",
      "hp": 4,
      "move": 2,
      "cost": {
        "food": 10,
        "wood": 2
      }
    },
    "siege": {
      "name": "Siege engine",
      "hp": 3,
      "move": 1,
      "cost": {
        "wood": 14,
        "ore": 6,
        "food": 4
      }
    },
    "transport": {
      "name": "Ground transport",
      "hp": 3,
      "move": 5,
      "cost": {
        "wood": 6,
        "metal": 2,
        "planks": 2,
        "food": 4
      },
      "capacity": 3
    },
    "scout": {
      "name": "Scout",
      "hp": 2,
      "move": 3,
      "cost": {
        "food": 6,
        "wood": 2
      }
    },
    "transportShip": {
      "name": "Transport ship",
      "hp": 4,
      "move": 5,
      "cost": {
        "planks": 8,
        "textile": 3,
        "food": 2
      },
      "naval": true,
      "capacity": 4
    },
    "warship": {
      "name": "Warship",
      "hp": 5,
      "move": 3,
      "cost": {
        "planks": 10,
        "textile": 4,
        "equipment": 3,
        "food": 4
      },
      "naval": true
    },
    "guardian": {
      "name": "Guardian",
      "hp": 6,
      "move": 2,
      "cost": {
        "food": 10,
        "metal": 2,
        "alloy": 2
      },
      "requires": "fortification"
    },
    "trapper": {
      "name": "Trapper",
      "hp": 3,
      "move": 2,
      "cost": {
        "food": 7,
        "textile": 2,
        "tools": 2
      },
      "requires": "engineering"
    },
    "bombardier": {
      "name": "Bombardier",
      "hp": 3,
      "move": 2,
      "cost": {
        "food": 8,
        "metal": 2,
        "munitions": 2
      },
      "requires": "demolition"
    },
    "apothecary": {
      "name": "Apothecary",
      "hp": 3,
      "move": 2,
      "cost": {
        "food": 8,
        "textile": 2,
        "medicine": 2
      }
    },
    "sentinel": {
      "name": "Sentinel",
      "hp": 5,
      "move": 1,
      "cost": {
        "wood": 6,
        "metal": 3,
        "instruments": 3,
        "equipment": 2
      }
    }
  }
} as const;
