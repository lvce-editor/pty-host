import { defineConfig } from 'eslint/config'
import * as config from '@lvce-editor/eslint-config'

export default defineConfig([
  ...config.default,
  ...config.recommendedActions,
  {
    // The terminal transport and its protocol tests send wire messages over raw sockets and stdio.
    files: [
      'packages/pty-host/src/parts/PersistentTerminals/PersistentTerminals.ts',
      'packages/pty-host/src/parts/PtyController/PtyController.ts',
      'packages/pty-host/test/BundledStartup.test.ts',
      'packages/pty-host/test/HandleWebSocket.test.ts',
      'packages/pty-host/test/PtyController.test.ts',
      'packages/pty-integration/src/SimpleIntegrationTestFramework.ts',
      'packages/pty-integration/src/SocketBasedIntegrationTestFramework.ts',
    ],
    rules: { 'rpc/no-manual-json-rpc-messages': 'off' },
  },
  {
    rules: {
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-dynamic-delete': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/prefer-readonly-parameter-types': 'off',
      '@typescript-eslint/restrict-plus-operands': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      'jest/no-conditional-expect': 'off',
      'no-case-declarations': 'off',
      'no-console': 'off',
      'unicorn/consistent-function-scoping': 'off',
      'unicorn/no-process-exit': 'off',
      '@cspell/spellchecker': 'off',
    },
  },
  {
    files: [
      'packages/pty-host/test/**/*.ts',
      'packages/pty-integration/test/**/*.ts',
    ],
    rules: {
      'jest/no-disabled-tests': 'off',
    },
  },
])
