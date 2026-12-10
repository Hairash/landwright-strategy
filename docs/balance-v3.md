# V3 balance defaults

Generated from `src/config/balance.ts`. Costs are fixed; no alternative recipes.

## Buildings

| Building | HP | Cost | Functions / prerequisites |
|---|---:|---|---|
| Headquarters | 16 | Starting HQ | Recruits Worker, Scout |
| Lumber mill | 4 | 6 wood | Extracts wood from forest |
| Farm | 4 | 6 wood | Extracts food from farmland |
| Mine | 4 | 8 wood | Extracts ore from mountain |
| Fishery | 4 | 6 wood | Extracts food from water; Coastal |
| Weaver | 4 | 8 wood, 2 ore | Extracts textile from farmland |
| Sawmill | 5 | 8 wood, 2 ore | 3 wood → 2 planks each owner turn |
| Watermill | 5 | 10 wood, 3 ore | 2 wood → 2 planks each owner turn; Coastal |
| Masonry | 5 | 8 wood | 3 ore → 2 bricks each owner turn |
| Smelter | 5 | 10 wood | 2 ore → 1 metal each owner turn |
| Toolmaker | 5 | 8 wood, 4 planks | 1 metal, 2 wood → 1 tools each owner turn |
| Armory | 5 | 8 wood, 4 bricks | 1 metal, 1 textile → 1 equipment each owner turn |
| Agricultural Center | 5 | 8 wood, 2 ore | Learns agriculture |
| Engineering Guild | 6 | 6 planks, 6 bricks, 3 tools | Learns engineering |
| Training Grounds | 6 | 10 wood, 6 food, 2 metal | Learns training |
| Explorers’ Guild | 5 | 8 wood, 4 textile, 2 tools | Learns explorers |
| Merchants’ Guild | 5 | 6 planks, 4 bricks, 6 gold | Learns merchants |
| Market | 5 | 10 wood, 2 ore |  |
| Barracks | 6 | 10 wood | Learns walls; Recruits Fighter, Guardian |
| Workshop | 6 | 12 wood, 5 ore | Recruits Siege engine, Ground transport, Trapper, Bombardier |
| Watchtower | 5 | 6 wood, 2 ore |  |
| Basic wall | 6 | 3 wood, 1 ore | Requires walls |
| Stone wall | 12 | 2 bricks, 1 ore | Requires engineering |
| Fort | 16 | 6 bricks, 2 metal, 2 equipment | Requires engineering; Recruits Fighter, Guardian |
| Shipyard | 6 | 8 planks, 3 metal, 3 textile | Learns naval; Recruits Transport ship, Warship; Coastal |
| Lighthouse | 5 | 4 planks, 3 bricks | Requires naval; Coastal |
| Great Monument | 16 | 25 planks, 30 bricks, 20 metal, 15 textile, 15 tools, 10 equipment, 8 instruments, 8 munitions, 10 luxuries, 8 alloy, 8 medicine, 8 jewelry, 50 gold |  |
| Crystal Mine | 4 | 8 wood, 3 ore | Extracts crystals (1/assigned deposit) |
| Oil Well | 4 | 8 wood, 2 ore | Extracts oil (1/assigned deposit) |
| Spice Garden | 4 | 6 wood, 2 food | Extracts spices (1/assigned deposit) |
| Tungsten Mine | 4 | 8 wood, 4 ore | Extracts tungsten (1/assigned deposit) |
| Herb Garden | 4 | 6 wood, 2 food | Extracts herbs (1/assigned deposit) |
| Pearl Collector | 4 | 8 wood, 2 ore | Extracts pearls (1/assigned deposit); Coastal |
| Precision Workshop | 6 | 8 wood, 3 tools, 2 crystals | Learns precision; 1 crystals, 1 metal → 1 instruments each owner turn; Recruits Sentinel |
| Oil Refinery | 5 | 8 wood, 3 metal, 2 oil | Learns demolition; 1 oil, 2 ore → 1 munitions each owner turn |
| Luxury Workshop | 5 | 8 wood, 3 planks, 2 spices | Learns luxury; 1 spices, 1 textile → 1 luxuries each owner turn |
| Alloy Forge | 6 | 8 wood, 3 metal, 2 tungsten | Learns alloy; 1 tungsten, 1 metal → 1 alloy each owner turn |
| Apothecary Guild | 5 | 8 wood, 3 textile, 2 herbs | Learns medicine; 1 herbs, 2 food → 1 medicine each owner turn; Recruits Apothecary |
| Jeweler | 5 | 6 wood, 2 tools, 2 pearls | Learns jewelry; 1 pearls, 1 gold → 1 jewelry each owner turn |
| Fortification Guild | 6 | 8 wood, 4 bricks, 2 alloy | Requires alloy; Learns fortification |
| Commercial Exchange | 6 | 8 planks, 4 luxuries, 6 gold | Requires luxury; Produces 1 Gold/turn |
| Commercial Harbor | 6 | 8 planks, 3 jewelry, 3 pearls | Requires jewelry; Produces 2 Gold/turn; Coastal |
| Reinforced Wall | 18 | 3 bricks, 2 alloy | Requires alloy |
| Ballista Tower | 8 | 6 wood, 3 metal, 3 tungsten | Requires fortification |
| Field Hospital | 6 | 6 wood, 3 textile, 3 medicine | Requires medicine |

## Units

| Unit | Category | HP | Movement | Cost | Required capability |
|---|---|---:|---:|---|---|
| Worker | Organic | 2 | 2 | 4 food | Operational local recruiter |
| Fighter | Organic | 4 | 2 | 10 food, 2 wood | Operational local recruiter |
| Siege engine | Mechanical | 3 | 1 | 14 wood, 6 ore, 4 food | Operational local recruiter |
| Ground transport | Mechanical | 3 | 5 | 6 wood, 2 metal, 2 planks, 4 food | Operational local recruiter |
| Scout | Organic | 2 | 3 | 6 food, 2 wood | Operational local recruiter |
| Transport ship | Mechanical | 4 | 5 | 8 planks, 3 textile, 2 food | Operational local recruiter |
| Warship | Mechanical | 5 | 3 | 10 planks, 4 textile, 3 equipment, 4 food | Operational local recruiter |
| Guardian | Organic | 6 | 2 | 10 food, 2 metal, 2 alloy | fortification |
| Trapper | Organic | 3 | 2 | 7 food, 2 textile, 2 tools | engineering |
| Bombardier | Organic | 3 | 2 | 8 food, 2 metal, 2 munitions | demolition |
| Apothecary | Organic | 3 | 2 | 8 food, 2 textile, 2 medicine | Operational local recruiter |
| Sentinel | Mechanical | 5 | 1 | 6 wood, 3 metal, 3 instruments, 2 equipment | Operational local recruiter |
