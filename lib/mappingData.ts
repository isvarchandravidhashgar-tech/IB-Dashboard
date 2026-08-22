export type LaneMapping = {
  hub_name: string;
  nextLocation: string;
};

export type SortCodeMapping = {
  nextDestination: string;
  stagingZone: string;
  stagingCage: string;
};

export const laneMapping: LaneMapping[] = [];

export const sortCodeMapping: SortCodeMapping[] = [];