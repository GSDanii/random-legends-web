import { fileURLToPath, URL } from 'node:url';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import tseslint from 'typescript-eslint';

const parentImport = {
  regex: '(^|/)\\.\\.(/|$)',
  message: 'Use the #/ alias instead of ../',
};
const nestedRelativeImport = {
  regex: '^\\./.*/',
  message: './ is only for files in the same folder.',
};
const axiosImport = {
  regex: '^axios($|/)',
  message: 'axios is only used by shared/infra/http.',
};

const forbid = (regex, message) => ({ regex, message });

const sharedBoundary = forbid('^#/(modules|app)(/|$)', 'shared cannot depend on modules or app.');
const moduleBoundary = forbid('^#/app(/|$)', 'modules cannot depend on app.');

const uiBoundary = forbid(
  '^#/(shared|modules/[^/]+)/infra(/|$)',
  'The UI uses hooks and domain, never infra.',
);

const layers = {
  domain: [
    forbid('^#/(?!(shared|modules/[^/]+)/domain/)', 'domain only depends on domain.'),
    forbid(
      '^(react|react-dom|react-router|react-i18next|i18next|axios|zustand|@tanstack/[^/]+)($|/)',
      'domain does not depend on React or data libraries.',
    ),
  ],
  infra: [forbid('^#/(shared|modules/[^/]+)/(hooks|ui)(/|$)', 'infra only depends on domain.')],
  hooks: [forbid('^#/(shared|modules/[^/]+)/ui(/|$)', 'hooks cannot depend on the UI.')],
  ui: [uiBoundary],
};

const restrictedSyntax = [
  {
    selector: 'TSUnknownKeyword',
    message: 'Name the concrete type.',
  },
  {
    selector: 'CallExpression[callee.property.name=/^(then|catch|finally)$/]',
    message: 'Use async/await.',
  },
  {
    selector: 'ImportExpression[source.type!="Literal"]',
    message: 'Dynamic imports need a literal path so that the layers can be checked.',
  },
];

// no-restricted-imports ignores import(), so every pattern is also expressed as a selector.
const restrict = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
  'no-restricted-syntax': [
    'error',
    ...restrictedSyntax,
    ...patterns.map(({ regex, message }) => ({
      selector: `ImportExpression[source.value=/${regex.replaceAll('/', '\\u002F')}/]`,
      message,
    })),
  ],
});

const common = [parentImport, nestedRelativeImport, axiosImport];

const roots = [
  { path: 'src/shared', boundary: sharedBoundary },
  { path: 'src/modules/*', boundary: moduleBoundary },
];

const layerConfigs = roots.flatMap(({ path, boundary }) => [
  {
    files: [`${path}/**/*.{ts,tsx}`],
    rules: restrict([...common, boundary]),
  },
  ...Object.entries(layers).map(([layer, patterns]) => ({
    files: [`${path}/${layer}/**/*.{ts,tsx}`],
    rules: restrict([...common, boundary, ...patterns]),
  })),
]);

export default defineConfig(
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url))),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  reactHooks.configs.flat.recommended,
  {
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.json', './tsconfig.node.json', './tsconfig.e2e.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      ...restrict(common),
    },
  },
  ...layerConfigs,
  {
    files: ['src/app/{layout,views}/**/*.{ts,tsx}'],
    rules: restrict([...common, uiBoundary]),
  },
  {
    files: ['src/shared/infra/http/**/*.ts'],
    rules: restrict([parentImport, nestedRelativeImport, sharedBoundary, ...layers.infra]),
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ['e2e/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', URL: 'readonly' } },
  },
  prettier,
);
