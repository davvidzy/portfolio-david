import { bootPage } from './js/common.js';
import { initProjectIntro } from './js/project-intro.js';
import { initContactForm } from './js/contact-form.js';

bootPage((entrance) => {
  initContactForm();
  entrance.started.then(initProjectIntro); // title, text and form enter as the curtain opens
});
