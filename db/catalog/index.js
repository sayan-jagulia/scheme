const categories = require('./categories');
const central = [
  ...require('./central-1'),
  ...require('./central-2')
];
const westBengal = [
  ...require('./west-bengal-1'),
  ...require('./west-bengal-2'),
  ...require('./west-bengal-3')
];

module.exports = {
  categories,
  schemes: [...central, ...westBengal]
};
