export * from './solver.js';
export * from './recaptcha-box.js';
export * from './translations.js';
export * from './audio.js';

// Backward compatible aliases matching Python module
export { RecaptchaV2Solver as Solver, RecaptchaV2Solver as AsyncSolver } from './solver.js';
