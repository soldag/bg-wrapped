module.exports = {
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  arrowParens: "always",
  plugins: ["@trivago/prettier-plugin-sort-imports"],
  importOrder: ["<THIRD_PARTY_MODULES>", "\\.css$", "^@/", "^@test/", "^[./]"],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true,
};
