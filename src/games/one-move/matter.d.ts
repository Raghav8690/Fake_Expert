// Phaser ships Matter 0.20 and its types. Import just the physics module so
// the standalone game and its Node simulations don't initialize a Phaser scene.
declare module 'phaser/src/physics/matter-js/CustomMain.js' {
  const Matter: typeof MatterJS
  export default Matter
}
