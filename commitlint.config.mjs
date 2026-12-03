export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['core', 'frames', 'extension', 'docs', 'ci', 'repo', 'release']],
  },
};
