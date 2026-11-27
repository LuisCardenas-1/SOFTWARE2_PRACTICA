export default {
  testEnvironment: 'node',
  transform: {},
  testMatch: ['**/src/__tests__/**/*.test.js'],
  collectCoverageFrom: [
    'src/modules/matching/**/*.js',
    'src/modules/profiles/score.js',
    '!src/modules/matching/service.js'
  ],
  coverageDirectory: 'coverage'
};
