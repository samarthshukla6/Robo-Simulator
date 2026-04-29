export type SceneObjectType = "cuboid" | "cylinder" | "pen" | "penholder" | "ball";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SceneObject {
  id: string;
  type: SceneObjectType;
  label: string;
  color: string;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  velocity: Vec3;
  mass: number;
  draggable: boolean;
  radius: number;
  selected: boolean;
}
