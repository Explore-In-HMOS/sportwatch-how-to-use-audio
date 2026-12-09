import seed from './util/seed.js';

export default {
    onCreate() {
        seed.run();
    }
};