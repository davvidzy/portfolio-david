import { bootPage } from './js/common.js';
import { initIntro } from './js/intro.js';
import { initHero } from './js/hero/index.js';
import { initScrollHint } from './js/hero/hint.js';
import { initWork } from './js/sections/work.js';
import { initServices } from './js/sections/services.js';
import { initTestimonials } from './js/sections/testimonials.js';

bootPage((entrance) => {
  initHero();
  initScrollHint(entrance);
  initWork();
  initServices();
  initTestimonials();
  entrance.started.then(initIntro); // hero text enters as the curtain opens
});
