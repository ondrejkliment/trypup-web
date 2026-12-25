// Řazení článků blogu: od nejnovějšího, sezonní (`seasonal: true` ve frontmatteru, např. článek
// o štěněti jako dárku) až za ostatními, ať po svátcích nezůstane první na úvodní stránce.
type BlogPost = { data: { date: Date; seasonal?: boolean } };
export const byBlogOrder = (a: BlogPost, b: BlogPost) =>
  Number(a.data.seasonal ?? false) - Number(b.data.seasonal ?? false) || b.data.date.valueOf() - a.data.date.valueOf();
