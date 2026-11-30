// Define the main interface for the monster data
export interface MonsterData {
  [id: string]: Monster;
}

export interface Monster {
  id: number;
  dbname: string;
  name: string;
  level: number;
  mvp: boolean;
  element: string;
  elementLevel: string;
  spawn: string[];
  propertyTable: {
    [key: string]: number;
  };
}
