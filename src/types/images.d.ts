// Déclarations ambiantes pour les imports d'images (ne pas ajouter d'import ici,
// sinon le fichier devient un module et les déclarations ne sont plus globales).
declare module "*.png" {
  const value: import("react-native").ImageSourcePropType;
  export default value;
}
declare module "*.jpg" {
  const value: import("react-native").ImageSourcePropType;
  export default value;
}
declare module "*.jpeg" {
  const value: import("react-native").ImageSourcePropType;
  export default value;
}
declare module "*.webp" {
  const value: import("react-native").ImageSourcePropType;
  export default value;
}
