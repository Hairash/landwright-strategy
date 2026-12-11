import {Resource,LandmarkType} from '../config/balance.js';
/** Visual aliases only. They never alter resource/terrain IDs or game rules. */
export const depositTiles:Partial<Record<Resource,string>>={crystals:'deposit-tiles/crystals',oil:'deposit-tiles/oil',spices:'deposit-tiles/spices',gold:'deposit-tiles/gold',herbs:'deposit-tiles/herbs',pearls:'deposit-tiles/pearls'};
export const landmarkArt:Record<LandmarkType,string>={granary:'landmarks/granary',quarry:'landmarks/quarry',trading:'landmarks/trading',grove:'landmarks/grove',tower:'landmarks/tower'};
