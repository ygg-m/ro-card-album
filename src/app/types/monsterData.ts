// Define the main interface for the monster data
export interface MonsterData {
  [id: string]: Monster;
}

export interface Monster {
  id: number;
  dbname: string;
  name: string | null;
  sprite: string;
  mvp: number;
  // element: string;
  // elementLevel: string;
}
