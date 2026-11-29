// Jest mock: icon components need native font loading, which doesn't exist in tests.
// Every icon set becomes a simple placeholder element called "Icon".
module.exports = {
  createIconSet: () => 'Icon',
};
