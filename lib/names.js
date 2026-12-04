// What Cakes and Core calls things. Safe to use in the browser and on the server.
export const VAULT = 'The Cake Vault';
export const VAULT_MEMBER = 'Vault Babe';            // a student with a Cake Vault membership
export const TEACHERS = 'Cupcakes & Cake Daddies';   // instructors, as a group
// Instructors choose female or male when they sign up: female instructors are Cupcakes, male instructors Cake Daddies.
export const TITLES = { cupcake: 'Cupcake', daddy: 'Cake Daddy' };
export const TITLE_CHOICES = [['cupcake', 'Female (Cupcake)', 'You will be listed as a Cupcake'], ['daddy', 'Male (Cake Daddy)', 'You will be listed as a Cake Daddy']];
export const CHOOSE_TITLE = 'Select Female (Cupcake) or Male (Cake Daddy)';
export const isTitle = (t) => Object.hasOwn(TITLES, String(t || ''));
export const titleOf = (u) => (isTitle(u?.title) ? TITLES[u.title] : 'Instructor');
