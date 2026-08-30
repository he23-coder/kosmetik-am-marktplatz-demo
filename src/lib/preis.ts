/** Einheitliche Preisdarstellung für Server und Browser. */
export const formatPrice = (value: number): string =>
  `${value.toFixed(2).replace(".", ",")} €`;
