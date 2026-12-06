export const toPascalCase = (input: string) => {
  return input.replace(/(\p{L})([\p{L}\p{N}]*)/gu, function (g0, g1, g2) {
    return g1.toUpperCase() + g2.toLowerCase();
  });
};
