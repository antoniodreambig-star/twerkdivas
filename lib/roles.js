// Account types. Stored in user.role:
//   'admin'   the owner and helpers
//   'member'  an instructor (the original name, kept so existing accounts need no changes)
//   'student' everyone else. A student who asks to teach has user.apply = { status: 'pending' | 'declined', at }.
export const isAdmin = (u) => u?.role === 'admin';
export const isInstructor = (u) => u?.role === 'admin' || u?.role === 'member';
export const isStudent = (u) => u?.role === 'student';
const LIVE = ['active', 'trialing', 'past_due'];
// An instructor in good standing: admin, free pass, or a live instructor subscription.
export const instructorActive = (u) => !!u && !u.suspended && isInstructor(u) && (u.role === 'admin' || !!u.comp || LIVE.includes(u.sub?.status));
export const hasLiveSub = (u) => LIVE.includes(u?.sub?.status);
export const typeOf = (u) => (isAdmin(u) ? 'admin' : isInstructor(u) ? 'instructor' : 'student');
export const homeFor = (u) => (isInstructor(u) ? '/app' : '/account');
